import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ChatService } from '../chat/chat.service';
import { WidgetContactService } from './widget-contact.service';
import { Response } from 'express';
import { randomUUID } from 'crypto';

export interface WidgetChatRequest {
  message: string;
  agentId: string;
  userId: string;
  threadId?: string;
  isWidget?: boolean;
}

@Injectable()
export class WidgetChatService {
  private readonly logger = new Logger(WidgetChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly chatService: ChatService,
    private readonly widgetContactService: WidgetContactService,
  ) {}

  /**
   * Processa chat do widget com criação de threads e dialogs
   */
  async processWidgetChat(
    request: WidgetChatRequest,
    req: any,
    res: Response,
  ): Promise<void> {
    try {
      this.logger.log(
        '🎨 WidgetChatService - Iniciando processamento do chat:',
        {
          agentId: request.agentId,
          userId: request.userId,
          messageLength: request.message?.length,
          hasThreadId: !!request.threadId,
        },
      );

      const { message, agentId, userId, threadId } = request;

      // Validar dados obrigatórios
      if (!message || !agentId || !userId) {
        throw new Error('Mensagem, agentId e userId são obrigatórios');
      }

      // Verificar se o agente existe e está ativo
      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          framework: true,
          workspaceId: true,
        },
      });

      if (!agent) {
        throw new NotFoundException(`Agente com ID ${agentId} não encontrado`);
      }

      if (agent.status !== 'ACTIVE') {
        throw new Error('Agente não está ativo');
      }

      this.logger.log('✅ WidgetChatService - Agente validado:', {
        id: agent.id,
        name: agent.name,
        framework: agent.framework,
      });

      // Extrair informações do request
      const ipAddress =
        req.ip ||
        req.connection?.remoteAddress ||
        req.headers['x-forwarded-for'] ||
        req.headers['x-real-ip'] ||
        '127.0.0.1';
      const userAgent = req.headers['user-agent'];
      const referrer = req.headers['referer'] || req.headers['referrer'];

      // Usar o userId do localStorage como identificador único
      const visitorFingerprint = userId;

      // Criar ou atualizar contato do widget
      this.logger.log('🔧 WidgetChatService - Dados para criação de contato:', {
        agentId,
        userId,
        ipAddress,
        userAgent: userAgent?.substring(0, 50) + '...',
        referrer,
        visitorFingerprint,
        isWidget: request.isWidget,
      });

      const widgetContact =
        await this.widgetContactService.createOrUpdateContact({
          agentId,
          userId,
          ipAddress,
          userAgent,
          referrer,
          metadata: {
            isWidget: request.isWidget,
            visitorFingerprint,
            timestamp: new Date().toISOString(),
          },
        });

      this.logger.log('👤 WidgetChatService - Contato processado:', {
        contactId: widgetContact.id,
        agentId: widgetContact.agentId,
        userId: widgetContact.userId,
        ipAddress: widgetContact.ipAddress,
        visitCount: widgetContact.visitCount,
      });

      // Criar um usuário temporário para o widget se não existir
      const tempUser = await this.createOrGetTempUser(
        userId,
        agent.workspaceId || '',
      );

      // Buscar ou criar thread
      let thread;
      let isNewThread = false;
      if (threadId) {
        // Buscar thread existente
        thread = await this.prisma.thread.findUnique({
          where: { id: threadId },
          include: {
            members: true,
            agents: true,
          },
        });

        if (!thread) {
          this.logger.log('⚠️ Thread não encontrada, criando nova');
          thread = await this.createWidgetThread(
            agentId,
            tempUser.id,
            widgetContact.id,
          );
          isNewThread = true;
        }
      } else {
        // Buscar thread existente baseada no contato do widget
        const existingThread = await this.prisma.thread.findFirst({
          where: {
            agents: {
              some: {
                id: agentId,
              },
            },
            members: {
              some: {
                entity: 'CONTACT',
                entityId: widgetContact.id,
              },
            },
          },
          include: {
            members: true,
            agents: true,
          },
          orderBy: {
            updatedAt: 'desc',
          },
        });

        if (existingThread) {
          this.logger.log(
            '🔄 Thread existente encontrada para o contato:',
            existingThread.id,
          );
          thread = existingThread;
          isNewThread = false;
        } else {
          // Criar nova thread
          thread = await this.createWidgetThread(
            agentId,
            tempUser.id,
            widgetContact.id,
          );
          isNewThread = true;
        }
      }

      this.logger.log('🧵 WidgetChatService - Thread processada:', {
        id: thread.id,
        title: thread.title,
        membersCount: thread.members.length,
        members: thread.members.map((m) => ({
          id: m.id,
          entity: m.entity,
          entityId: m.entityId,
          status: m.status,
          metadata: m.metadata,
        })),
        agentsCount: thread.agents?.length || 0,
        agents: thread.agents?.map((a) => ({ id: a.id, name: a.name })) || [],
      });

      // A mensagem do usuário será salva automaticamente pelo ChatService

      // Enviar informação sobre a thread se for nova
      if (isNewThread) {
        res.write(
          `data: ${JSON.stringify({ type: 'thread_created', threadId: thread.id })}\n\n`,
        );
      }

      // Processar resposta do agente usando o ChatService
      await this.processAgentResponse(
        message,
        agentId,
        widgetContact.id, // Usar widgetContactId em vez de tempUser.id
        thread.id,
        res,
        widgetContact.id,
      );
    } catch (error) {
      this.logger.error('❌ WidgetChatService - Erro no processamento:', error);
      throw error;
    }
  }

  /**
   * Cria ou busca usuário temporário para o widget
   */
  private async createOrGetTempUser(userId: string, workspaceId: string) {
    try {
      this.logger.log(
        '🔍 WidgetChatService - Iniciando criação/busca de usuário:',
        userId,
      );

      // Tentar buscar usuário existente
      let user = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!user) {
        this.logger.log(
          '🆕 WidgetChatService - Usuário não encontrado, criando novo',
        );

        // Usar upsert para criar ou atualizar usuário
        const uniqueUsername = `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        this.logger.log('🔧 WidgetChatService - Dados para criação:', {
          id: userId,
          username: uniqueUsername,
          email: `widget-${userId}@temp.local`,
        });

        user = await this.prisma.profile.upsert({
          where: { id: userId },
          create: {
            id: userId,
            name: `Widget User ${userId.substring(0, 8)}`,
            email: `widget-${userId}@temp.local`,
            username: uniqueUsername,
            role: 'VIEWER',
            emailConfirmed: false,
          },
          update: {
            // Não atualizar nada se já existir
          },
        });

        this.logger.log('👤 WidgetChatService - Usuário processado:', user.id);
      } else {
        this.logger.log(
          '✅ WidgetChatService - Usuário existente encontrado:',
          user.id,
        );
      }

      // Verificar se o usuário é membro do workspace
      const workspaceMember = await this.prisma.workspaceMember.findUnique({
        where: {
          profileId_workspaceId: {
            profileId: userId,
            workspaceId: workspaceId,
          },
        },
      });

      if (!workspaceMember) {
        // Adicionar usuário ao workspace
        await this.prisma.workspaceMember.create({
          data: {
            profileId: userId,
            workspaceId: workspaceId,
            role: 'VIEWER',
          },
        });

        this.logger.log(
          '🏢 WidgetChatService - Usuário adicionado ao workspace',
        );
      }

      return user;
    } catch (error) {
      this.logger.error(
        '❌ WidgetChatService - Erro ao criar/buscar usuário:',
        error,
      );
      throw error;
    }
  }

  /**
   * Cria thread específica para o widget
   */
  private async createWidgetThread(
    agentId: string,
    userId: string,
    widgetContactId: string,
  ) {
    try {
      const thread = await this.prisma.thread.create({
        data: {
          title: `Widget Chat - ${new Date().toLocaleString()}`,
          type: 'CONVERSATION',
          status: 'ACTIVE',
          metadata: {
            source: 'widget',
            widgetContactId,
            createdAt: new Date().toISOString(),
          },
          // Associar o agente à thread
          agents: {
            connect: {
              id: agentId,
            },
          },
          // Criar ThreadMember para o agente e contato do widget
          // IMPORTANTE:
          // - entity: 'USER' deve ser usado apenas para usuários logados (com token válido)
          // - entity: 'CONTACT' deve ser usado para widgets (usuários não logados)
          members: {
            create: [
              {
                entity: 'AGENT',
                entityId: agentId,
                status: 'ACTIVE',
                metadata: {
                  agentId,
                  source: 'widget',
                },
              },
              {
                entity: 'CONTACT', // Widget: usuário não logado
                entityId: widgetContactId,
                status: 'ACTIVE',
                metadata: {
                  widgetContactId,
                  userId,
                  source: 'widget',
                },
              },
            ],
          },
        },
        include: {
          members: true,
          agents: true,
        },
      });

      this.logger.log('🧵 WidgetChatService - Thread criada:', {
        threadId: thread.id,
        membersCount: thread.members.length,
        members: thread.members.map((m) => ({
          entity: m.entity,
          entityId: m.entityId,
          status: m.status,
        })),
        agentsCount: thread.agents.length,
        agents: thread.agents.map((a) => ({ id: a.id, name: a.name })),
      });

      // Criar dialog inicial
      await this.prisma.dialog.create({
        data: {
          threadId: thread.id,
          sender: {
            entity: 'SYSTEM',
            identifier: 'system',
            name: 'Sistema',
            app: 'WIDGET',
          },
          destination: {
            entity: 'CONTACT',
            identifier: widgetContactId,
            name: 'Contato Widget',
            app: 'WIDGET',
          },
          content: {
            type: 'TEXT',
            payload: {
              text: 'Conversa iniciada via widget',
            },
          },
          metadata: {
            type: 'widget_thread_created',
            agentId,
            userId,
            widgetContactId,
            timestamp: new Date().toISOString(),
          },
          timestamp: new Date(),
        },
      });

      return thread;
    } catch (error) {
      this.logger.error('❌ WidgetChatService - Erro ao criar thread:', error);
      throw error;
    }
  }

  /**
   * Salva mensagem do usuário no sistema de dialogs
   */
  private async saveUserMessage(
    threadId: string,
    widgetContactId: string,
    agentId: string,
    message: string,
  ) {
    try {
      const widgetContact = await this.prisma.widgetContact.findUnique({
        where: { id: widgetContactId },
        select: { userId: true, ipAddress: true },
      });

      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        select: { name: true },
      });

      const dialog = await this.prisma.dialog.create({
        data: {
          threadId,
          sender: {
            entity: 'CONTACT',
            identifier: widgetContactId,
            name: 'Contato Widget',
            app: 'WIDGET',
          },
          destination: {
            entity: 'AGENT',
            identifier: agentId,
            name: agent?.name || 'Agente',
            app: 'AGENT',
          },
          content: {
            type: 'TEXT',
            payload: {
              text: message,
            },
          },
          metadata: {
            widgetContactId,
            userId: widgetContact?.userId,
            agentId,
            source: 'widget',
            timestamp: new Date().toISOString(),
          },
          timestamp: new Date(),
        },
      });

      this.logger.log(
        '💬 WidgetChatService - Mensagem do usuário salva:',
        dialog.id,
      );
      return dialog;
    } catch (error) {
      this.logger.error(
        '❌ WidgetChatService - Erro ao salvar mensagem do usuário:',
        error,
      );
      throw error;
    }
  }

  /**
   * Processa resposta do agente usando o ChatService
   */
  private async processAgentResponse(
    message: string,
    agentId: string,
    userId: string,
    threadId: string,
    res: Response,
    widgetContactId: string,
  ) {
    try {
      this.logger.log('🤖 WidgetChatService - Processando resposta do agente');

      // Usar o ChatService para processar a resposta
      await this.chatService.streamChatResponse(
        message,
        agentId,
        userId,
        res,
        threadId,
        true, // isWidget = true
      );

      // A resposta do agente será salva automaticamente pelo ChatService
      this.logger.log('✅ WidgetChatService - Resposta do agente processada');
    } catch (error) {
      this.logger.error(
        '❌ WidgetChatService - Erro ao processar resposta do agente:',
        error,
      );

      // Enviar erro para o cliente
      const errorMessage = {
        type: 'ERROR',
        error: error.message || 'Erro interno do servidor',
      };

      res.write(`data: ${JSON.stringify(errorMessage)}\n\n`);
      res.end();
    }
  }
}
