import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { JsonObject } from '@prisma/client/runtime/library';
import { createUIMessageStream, pipeUIMessageStreamToResponse } from 'ai';
import { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { AgentVoltService } from '../../services/agent-volt.service';
import { AgnoService } from '../../services/agno.service';
import { TokenUsageService } from '../../services/token-usage.service';

export type AgentWithPayload = Prisma.AgentGetPayload<{
  include: {
    model: {
      include: {
        provider: true;
      };
    };
    workspace: {
      include: {
        members: true;
      };
    };
    vectorStore: {
      include: {
        files: true;
      };
    };
    credentials: {
      include: {
        mcpServer: true;
      };
    };
    tools: true;
    subagents: true;
  };
}>;

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenUsageService: TokenUsageService,
    private readonly agentVoltService: AgentVoltService,
    private readonly agnoService: AgnoService,
  ) {}

  async createThread(
    agentId: string,
    userId: string,
    title?: string,
    isWidget?: boolean,
  ) {
    try {
      this.logger.log(`📝 Criando nova thread`, {
        agentId,
        userId,
        title: title || 'Nova conversa',
      });

      // Buscar informações do agente
      console.log('🔍 ChatService - Buscando agente:', { agentId, userId });

      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        include: {
          workspace: {
            include: {
              members: {
                where: { profileId: userId },
              },
            },
          },
        },
      });

      console.log('🔍 ChatService - Agente encontrado:', {
        found: !!agent,
        agentId: agent?.id,
        workspaceId: agent?.workspaceId,
        hasWorkspace: !!agent?.workspace,
        membersCount: agent?.workspace?.members?.length || 0,
      });

      if (!agent) {
        console.error('❌ ChatService - Agente não encontrado:', agentId);
        throw new NotFoundException('Agente não encontrado');
      }

      // Verificar se o usuário tem acesso ao workspace do agente
      if (!agent.workspace?.members?.length) {
        console.error(
          '❌ ChatService - Usuário não tem acesso ao workspace do agente:',
          {
            agentId,
            userId,
            workspaceId: agent.workspaceId,
            hasWorkspace: !!agent.workspace,
          },
        );
        throw new NotFoundException('Usuário não tem acesso a este agente');
      }

      // Verificar se o agente está ativo
      if (agent.status !== 'ACTIVE') {
        throw new NotFoundException('Agente não está ativo');
      }

      // Criar nova thread
      const thread = await this.prisma.thread.create({
        data: {
          title: title || 'Nova conversa',
          context: JSON.stringify({
            agentName: agent.name,
            workspaceName: agent.workspace?.name,
          }),
          responsable: {
            entity: 'AGENT',
            identifier: agentId,
          },
          agents: {
            connect: {
              id: agentId,
            },
          },
          members: {
            create: [
              {
                entity: isWidget ? 'CONTACT' : 'USER',
                entityId: userId,
                status: 'ACTIVE',
              },
              {
                entity: 'AGENT',
                entityId: agentId,
                status: 'ACTIVE',
              },
            ],
          },
        },
        include: {
          members: true,
          agents: true,
        },
      });

      this.logger.log(`✅ Thread criada com sucesso: ${thread.id}`);

      // 🎯 Buscar dialogs da thread para incluir no retorno
      const dialogs = await this.prisma.dialog.findMany({
        where: { threadId: thread.id },
        orderBy: { timestamp: 'asc' },
      });

      this.logger.log(
        `📚 Dialogs encontrados para thread ${thread.id}:`,
        dialogs.length,
      );

      return {
        id: thread.id,
        title: title || 'Nova conversa',
        agentId,
        userId,
        responsable: thread.responsable,
        createdAt: thread.createdAt,
        updatedAt: thread.updatedAt,
        dialogs, // 🎯 Incluir dialogs no retorno
      };
    } catch (error) {
      this.logger.error('❌ Erro ao criar thread:', error);
      throw error;
    }
  }

  async getThreads(agentId: string, userId: string, isWidget?: boolean) {
    try {
      this.logger.log(`📋 Buscando threads do agente`, {
        agentId,
        userId,
      });

      // Buscar threads do agente para o usuário
      const threads = await this.prisma.thread.findMany({
        where: {
          agents: {
            some: {
              id: agentId,
            },
          },
          members: {
            some: {
              entity: isWidget ? 'CONTACT' : 'USER',
              entityId: userId,
            },
          },
        },
        include: {
          dialogs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
          members: true,
        },
        orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      });

      this.logger.log(`✅ Encontradas ${threads.length} threads`);

      return threads;
    } catch (error) {
      this.logger.error('❌ Erro ao buscar threads:', error);
      throw error;
    }
  }

  async getThreadById(threadId: string, userId: string, isWidget?: boolean) {
    try {
      this.logger.log(`🔍 Buscando thread por ID: ${threadId}`, {
        threadId,
        userId,
      });

      // Buscar thread específica
      const thread = await this.prisma.thread.findUnique({
        where: { id: threadId },
        include: {
          agents: true,
          members: {
            where: {
              entity: isWidget ? 'CONTACT' : 'USER',
              entityId: userId,
            },
          },
          dialogs: {
            orderBy: { timestamp: 'asc' },
          },
        },
      });

      if (!thread) {
        this.logger.warn(`⚠️ Thread não encontrada: ${threadId}`);
        throw new NotFoundException('Thread não encontrada');
      }

      // Verificar se o usuário tem acesso a esta thread
      if (!thread.members?.length) {
        this.logger.warn(`⚠️ Usuário não tem acesso à thread: ${threadId}`);
        throw new NotFoundException('Usuário não tem acesso a esta thread');
      }

      this.logger.log(`✅ Thread encontrada: ${thread.id} - ${thread.title}`);

      return {
        ...thread,
        responsable: thread.responsable,
      };
    } catch (error) {
      this.logger.error('❌ Erro ao buscar thread por ID:', error);
      throw error;
    }
  }

  async getThreadDialogs(threadId: string, userId: string, isWidget?: boolean) {
    try {
      this.logger.log(`📚 Buscando dialogs da thread: ${threadId}`, {
        threadId,
        userId,
      });

      // Verificar se o usuário tem acesso à thread
      const threadAccess = await this.prisma.thread.findFirst({
        where: {
          id: threadId,
          members: {
            some: {
              entity: isWidget ? 'CONTACT' : 'USER',
              entityId: userId,
            },
          },
        },
        select: { id: true },
      });

      if (!threadAccess) {
        this.logger.warn(`⚠️ Usuário não tem acesso à thread: ${threadId}`);
        throw new NotFoundException('Usuário não tem acesso a esta thread');
      }

      // Buscar todos os dialogs da thread
      const dialogs = await this.prisma.dialog.findMany({
        where: { threadId },
        orderBy: { createdAt: 'asc' },
      });

      this.logger.log(
        `✅ Encontrados ${dialogs.length} dialogs na thread: ${threadId}`,
      );

      return dialogs;
    } catch (error) {
      this.logger.error('❌ Erro ao buscar dialogs da thread:', error);
      throw error;
    }
  }

  async streamChatResponse(
    message: string,
    agentId: string,
    userId: string,
    res: Response,
    threadId?: string,
    isWidget?: boolean,
  ): Promise<void> {
    try {
      this.logger.log(`🚀 Iniciando stream do chat`, {
        agentId,
        userId,
        messageLength: message.length,
      });

      // Buscar informações do agente
      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        include: {
          model: {
            include: {
              provider: true,
            },
          },
          workspace: {
            include: {
              members: {
                where: { profileId: userId },
              },
            },
          },
          vectorStore: {
            include: {
              files: true,
            },
          },
          credentials: {
            include: {
              mcpServer: true,
            },
          },
          tools: true,
          subagents: true,
        },
      });

      if (!agent) {
        throw new NotFoundException('Agente não encontrado');
      }

      // Verificar se o usuário tem acesso ao workspace do agente (pular para widgets)
      if (!isWidget && !agent.workspace?.members?.length) {
        throw new NotFoundException('Usuário não tem acesso a este agente');
      }

      // Verificar se o agente está ativo
      if (agent.status !== 'ACTIVE') {
        throw new NotFoundException('Agente não está ativo');
      }

      this.logger.log(`✅ Agente validado`, {
        agentName: agent.name,
        framework: agent.framework,
        modelName: agent.model?.name || 'N/A',
        workspaceName: agent.workspace?.name || 'N/A',
      });

      // Buscar thread específica ou criar nova
      let thread;

      if (threadId) {
        // Buscar thread específica
        thread = await this.prisma.thread.findFirst({
          where: {
            id: threadId,
            status: 'ACTIVE',
            members: {
              some: {
                entity: isWidget ? 'CONTACT' : 'USER',
                entityId: userId,
                status: 'ACTIVE',
              },
            },
          },
          include: {
            agents: true,
            members: true,
          },
        });

        if (!thread) {
          throw new NotFoundException('Thread não encontrada ou sem acesso');
        }

        // 🎯 Verificar se o agente está associado à thread
        const isAgentInThread = thread.agents.some(
          (agent) => agent.id === agentId,
        );

        if (!isAgentInThread) {
          this.logger.log(
            `🔄 Agente ${agentId} não está na thread ${threadId}, adicionando...`,
          );

          // Adicionar o agente à thread
          await this.prisma.thread.update({
            where: { id: threadId },
            data: {
              agents: {
                connect: {
                  id: agentId,
                },
              },
              members: {
                create: {
                  entity: 'AGENT',
                  entityId: agentId,
                  status: 'ACTIVE',
                },
              },
            },
          });

          this.logger.log(
            `✅ Agente ${agentId} adicionado à thread ${threadId}`,
          );
        }
      } else {
        // Buscar thread mais recente ou criar nova
        thread = await this.prisma.thread.findFirst({
          where: {
            agents: {
              some: {
                id: agentId,
              },
            },
            AND: [
              {
                members: {
                  some: {
                    entity: isWidget ? 'CONTACT' : 'USER',
                    entityId: userId,
                    status: 'ACTIVE',
                  },
                },
              },
              {
                members: {
                  some: {
                    entity: 'AGENT',
                    entityId: agentId,
                    status: 'ACTIVE',
                  },
                },
              },
            ],
            status: 'ACTIVE',
          },
          orderBy: {
            updatedAt: 'desc',
          },
        });

        if (!thread) {
          // Criar nova thread
          thread = await this.prisma.thread.create({
            data: {
              context: JSON.stringify({
                agentName: agent.name,
                workspaceName: agent.workspace?.name,
              }),
              agents: {
                connect: {
                  id: agentId,
                },
              },
              members: {
                create: [
                  {
                    entity: isWidget ? 'CONTACT' : 'USER',
                    entityId: userId,
                    status: 'ACTIVE',
                  },
                  {
                    entity: 'AGENT',
                    entityId: agentId,
                    status: 'ACTIVE',
                  },
                ],
              },
            },
          });
          this.logger.log(`📝 Nova thread criada: ${thread.id}`);
        } else {
          this.logger.log(`📝 Thread existente encontrada: ${thread.id}`);
        }
      }

      // Buscar nome do usuário
      const user = await this.prisma.profile.findUnique({
        where: { id: userId },
        select: { name: true },
      });

      // Salvar mensagem do usuário
      const userDialog = await this.prisma.dialog.create({
        data: {
          threadId: thread.id,
          sender: {
            entity: isWidget ? 'CONTACT' : 'USER',
            identifier: userId,
            name: user?.name || 'Usuário',
            app: 'WEB_CHAT',
          },
          destination: {
            entity: 'AGENT',
            identifier: agentId,
            name: agent.name,
            app: 'AGENT',
          },
          content: {
            type: 'TEXT',
            payload: {
              text: message,
            },
          },
          metadata: {
            userId,
            agentId,
            timestamp: new Date().toISOString(),
          },
          timestamp: new Date(),
        },
      });

      this.logger.log(`💬 Mensagem do usuário salva: ${userDialog.id}`);

      // Roteamento baseado no framework do agente
      let agentResponse: string;

      switch (agent.framework) {
        case 'VOLTAGENT':
          agentResponse = await this.streamWithAgentVolt(
            agent,
            message,
            userId,
            thread.id,
            res,
          );
          break;

        case 'AGNO':
        default:
          agentResponse = await this.streamWithAgno(
            agent,
            message,
            userId,
            thread.id,
            res,
          );
          break;
      }

      console.log(agentResponse, 'AGENT RESPONSE');
      // CORREÇÃO: Mensagem já é salva pelo ChatStreamingService
      // Removendo salvamento duplicado
      let agentDialog: any = null;
      this.logger.log(`🤖 Resposta do agente processada (salva pelo ChatStreamingService)`);

      // Calcular e registrar uso de tokens
      const model = agent.model?.slug || 'unknown';
      const provider = agent.model?.provider?.slug || 'unknown';

      // Para teste: usar 50 tokens fixos por comando (25 input + 25 output)
      const inputTokens = 25; // this.tokenUsageService.calculateTokens(message, model);
      const outputTokens = 25; // this.tokenUsageService.calculateTokens(agentResponse, model);

      // Registrar uso de tokens
      try {
        await this.tokenUsageService.recordTokenUsage({
          workspaceId: agent.workspaceId!,
          userId,
          agentId,
          threadId: thread.id,
          dialogId: agentDialog.id,
          inputTokens,
          outputTokens,
          model,
          provider,
          metadata: {
            userMessage: message.substring(0, 100) + '...',
            agentResponse: agentResponse.substring(0, 100) + '...',
            timestamp: new Date().toISOString(),
          },
        });
      } catch (tokenError) {
        this.logger.error('❌ Erro ao registrar tokens:', tokenError);
        // Não falhar a requisição por erro de token tracking
      }

      // Atualizar thread
      await this.prisma.thread.update({
        where: { id: thread.id },
        data: {
          updatedAt: new Date(),
        },
      });

      this.logger.log(`✅ Stream finalizado`, { threadId: thread.id });
    } catch (error) {
      this.logger.error('❌ Erro no stream do chat:', error);
      throw error;
    }
  }

  async getChatHistory(
    agentId: string,
    userId: string,
    threadId?: string,
    isWidget?: boolean,
  ) {
    try {
      this.logger.log(`📚 Buscando histórico do chat`, {
        agentId,
        userId,
        threadId,
      });

      const whereClause: any = {
        agents: {
          some: {
            id: agentId,
          },
        },
        members: {
          some: {
            entity: isWidget ? 'CONTACT' : 'USER',
            entityId: userId,
          },
        },
      };

      // Se threadId for fornecido, filtrar apenas essa thread
      if (threadId) {
        whereClause.id = threadId;
      }

      const threads = await this.prisma.thread.findMany({
        where: whereClause,
        include: {
          dialogs: {
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
        orderBy: {
          updatedAt: 'desc',
        },
      });

      return threads;
    } catch (error) {
      this.logger.error('❌ Erro ao buscar histórico:', error);
      throw error;
    }
  }

  async clearChatHistory(agentId: string, userId: string, isWidget?: boolean) {
    try {
      this.logger.log(`🗑️ Limpando histórico do chat`, { agentId, userId });

      // Buscar threads relacionadas
      const threads = await this.prisma.thread.findMany({
        where: {
          agents: {
            some: {
              id: agentId,
            },
          },
          members: {
            some: {
              entity: isWidget ? 'CONTACT' : 'USER',
              entityId: userId,
            },
          },
        },
        select: {
          id: true,
        },
      });

      const threadIds = threads.map((t) => t.id);

      // Deletar dialogs relacionados
      await this.prisma.dialog.deleteMany({
        where: {
          threadId: {
            in: threadIds,
          },
        },
      });

      // Deletar threads
      await this.prisma.thread.deleteMany({
        where: {
          id: {
            in: threadIds,
          },
        },
      });

      this.logger.log(`✅ Histórico limpo com sucesso`);
    } catch (error) {
      this.logger.error('❌ Erro ao limpar histórico:', error);
      throw error;
    }
  }

  public async streamWithAgentVolt(
    agent: AgentWithPayload,
    message: string,
    userId: string,
    threadId: string,
    res: Response,
  ): Promise<string> {
    try {
      this.logger.log(
        `🚀 Iniciando stream com AgentVolt para agente ${agent.slug}`,
      );

      // Verificar se o agente já foi inicializado no AgentVolt
      const isInitialized = await this.agentVoltService.isAgentInitialized(
        agent.slug,
      );

      if (!isInitialized) {
        this.logger.log(
          `🔄 Inicializando agente ${agent.slug} no AgentVolt...`,
        );
        const success = await this.agentVoltService.initializeAgent({
          slug: agent.slug,
          name: agent.name,
          instructions: agent.instructions,
          model: {
            temperature: 0.7,
            maxTokens: 4000,
          },
        });

        if (!success) {
          throw new Error('Falha ao inicializar agente no AgentVolt');
        }
      }

      // Fazer stream com o AgentVolt
      const agentVoltStream = await this.agentVoltService.streamWithAgentVolt(
        agent.id,
        message,
        userId,
        threadId,
        agent,
        {
          contextLimit: 10,
          temperature: 0.7,
          maxTokens: 1000,
        },
      );

      // Criar stream UI usando createUIMessageStream
      const stream = createUIMessageStream({
        execute: ({ writer }) => {
          // Escrever evento de início
          writer.write({ type: 'start' });

          // Processar stream do AgentVolt (Node.js Readable stream)
          const nodeStream = agentVoltStream as any;
          let fullResponse = '';
          let buffer = '';

          nodeStream.on('data', (chunk: Buffer) => {
            const chunkStr = chunk.toString();
            buffer += chunkStr;

            // Processar chunks completos
            const lines = buffer.split('\n');
            buffer = lines.pop() || ''; // Manter última linha incompleta no buffer

            for (const line of lines) {
              if (line.trim()) {
                if (line.startsWith('data: ')) {
                  try {
                    const jsonData = line.slice(6);
                    const data = JSON.parse(jsonData);

                    // Estruturar dados de forma compatível com o frontend
                    let structuredData: any = {
                      type: data.type,
                    };

                    // Mapear diferentes tipos de dados para a estrutura esperada pelo frontend
                    if (data.type === 'text-delta' && data.text) {
                      structuredData.text = data.text;
                    } else if (data.type === 'content' && data.content) {
                      structuredData.text = data.content;
                    } else if (data.type === 'reasoning' && data.reasoning) {
                      structuredData.text = data.reasoning;
                    } else if (data.type === 'tool-call') {
                      structuredData.toolName = data.toolName;
                      structuredData.args = data.args;
                      structuredData.result = data.result;
                    } else {
                      // Para outros tipos, incluir os dados originais
                      structuredData = { ...structuredData, ...data };
                    }

                    console.log(structuredData, 'structuredData');
                    writer.write(structuredData);

                    // if (data.type === 'text-delta' && data.text) {
                    //   fullResponse += data.text;
                    //   // Enviar delta de texto
                    //   writer.write({
                    //     type: 'text-delta',
                    //     delta: data.text,
                    //     id: `delta-${Date.now()}-${Math.random()}`,
                    //   });
                    // } else if (data.type === 'content' && data.content) {
                    //   fullResponse += data.content;
                    //   // Enviar delta de texto
                    //   writer.write({
                    //     type: 'text-delta',
                    //     delta: data.content,
                    //     id: `delta-${Date.now()}-${Math.random()}`,
                    //   });
                    // } else {
                    //   // Enviar outros tipos de dados
                    //   writer.write({
                    //     type: data.type,
                    //     data: data,
                    //   });
                    // }
                  } catch (error) {
                    // Se não conseguir parsear, tratar como texto puro
                    fullResponse += line;
                    writer.write({
                      type: 'text-delta',
                      delta: line + '\n',
                      id: `delta-${Date.now()}-${Math.random()}`,
                    });
                  }
                } else {
                  // Texto puro
                  fullResponse += line;
                  writer.write({
                    type: 'text-delta',
                    delta: line + '\n',
                    id: `delta-${Date.now()}-${Math.random()}`,
                  });
                }
              }
            }
          });

          nodeStream.on('end', () => {
            // Processar qualquer conteúdo restante no buffer
            if (buffer.trim()) {
              if (buffer.startsWith('data: ')) {
                try {
                  const jsonData = buffer.slice(6);
                  const data = JSON.parse(jsonData);

                  if (data.type === 'text-delta' && data.text) {
                    fullResponse += data.text;
                    writer.write({
                      type: 'text-delta',
                      delta: data.text,
                      id: `delta-${Date.now()}-${Math.random()}`,
                    });
                  } else if (data.type === 'content' && data.content) {
                    fullResponse += data.content;
                    writer.write({
                      type: 'text-delta',
                      delta: data.content,
                      id: `delta-${Date.now()}-${Math.random()}`,
                    });
                  } else {
                    writer.write({
                      type: 'data-custom',
                      data: data,
                    });
                  }
                } catch {
                  // Se não conseguir parsear, tratar como texto puro
                  fullResponse += buffer;
                  writer.write({
                    type: 'text-delta',
                    delta: buffer,
                    id: `delta-${Date.now()}-${Math.random()}`,
                  });
                }
              } else {
                // Texto puro
                fullResponse += buffer;
                writer.write({
                  type: 'text-delta',
                  delta: buffer,
                  id: `delta-${Date.now()}-${Math.random()}`,
                });
              }
            }

            // Finalizar stream
            writer.write({ type: 'finish' });
          });

          nodeStream.on('error', (error) => {
            writer.write({
              type: 'error',
              errorText: error instanceof Error ? error.message : String(error),
            });
          });
        },
      });

      // Usar pipeUIMessageStreamToResponse para enviar o stream
      pipeUIMessageStreamToResponse({ stream, response: res });

      // Retornar uma promise que resolve quando o stream terminar
      return new Promise<string>((resolve, reject) => {
        const nodeStream = agentVoltStream as any;
        let fullResponse = '';

        nodeStream.on('data', (chunk: Buffer) => {
          const chunkStr = chunk.toString();
          const lines = chunkStr.split('\n');

          for (const line of lines) {
            if (line.trim() && line.startsWith('data: ')) {
              try {
                const jsonData = line.slice(6);
                const data = JSON.parse(jsonData);
                if (data.type === 'text-delta' && data.text) {
                  fullResponse += data.text;
                } else if (data.type === 'content' && data.content) {
                  fullResponse += data.content;
                }
              } catch {
                // Ignorar linhas que não são JSON válido
              }
            }
          }
        });

        nodeStream.on('end', () => {
          resolve(fullResponse || 'Resposta vazia do AgentVolt');
        });

        nodeStream.on('error', (error) => {
          reject(error);
        });
      });
    } catch (error) {
      this.logger.error(`❌ Erro no stream com AgentVolt:`, error);
      throw error;
    }
  }

  private async streamWithAgno(
    agent: any,
    message: string,
    userId: string,
    threadId: string,
    res: Response,
  ): Promise<string> {
    try {
      this.logger.log(`🚀 Iniciando stream com Agno para agente ${agent.slug}`);

      // Verificar se o modelo está configurado
      const appSettings = agent.model?.provider?.settings;
      if (!appSettings?.apiKey) {
        throw new NotFoundException('Modelo do agente não está configurado');
      }

      const base_url =
        (agent.model?.provider?.settings as JsonObject)?.base_url || null;

      // Preparar payload para o Agno
      const agnoPayload = {
        session_id: threadId,
        sender: {
          entity: 'USER',
          identifier: userId,
          app: 'web-chat',
        },
        destination: {
          entity: 'AGENT',
          identifier: agent.id,
          app: 'agent',
        },
        content: {
          type: 'text',
          payload: {
            text: message,
          },
        },
        metadata: {
          agentId: agent.id,
          agentSlug: agent.slug,
          userId,
          threadId,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
        agent: {
          id: agent.id,
          slug: agent.slug,
          name: agent.name,
          instructions: agent.instructions,
          currentModelId: agent.modelId,
          workspaceId: agent.workspaceId,
          provider:
            agent.model?.provider?.slug === 'zai'
              ? 'zai'
              : agent.model?.provider?.slug || 'zai',
          model: agent.model?.slug || '',
          api_key: appSettings?.apiKey || '',
          base_url: base_url || null,
          ...(agent.vectorStoreId && {
            vectorStoreId: agent.vectorStoreId,
          }),
          ...(agent.credentials && {
            credentials: agent.credentials,
          }),
          mcpServersJson: agent.mcpServersJson,
        },
      };

      // Fazer requisição para o Agno
      const agnoResult = await this.agnoService.streamWithAgno(
        message,
        agent.id,
        userId,
        threadId,
        agnoPayload.agent,
      );

      const agentResponse =
        agnoResult.content?.payload?.text ||
        'Erro ao processar resposta do agente';

      // Criar stream UI usando createUIMessageStream
      const stream = createUIMessageStream({
        execute: ({ writer }) => {
          // Escrever evento de início
          writer.write({ type: 'start' });

          // Simular streaming da resposta
          const words = agentResponse.split(' ');

          for (let i = 0; i < words.length; i++) {
            const word = words[i];
            const isLastWord = i === words.length - 1;
            const content = word + (isLastWord ? '' : ' ');

            // Enviar delta de texto
            writer.write({
              type: 'text-delta',
              delta: content,
              id: `delta-${Date.now()}-${Math.random()}`,
            });

            // Simular delay para streaming
            setTimeout(() => {}, 50);
          }

          // Finalizar stream
          writer.write({ type: 'finish' });
        },
      });

      // Usar pipeUIMessageStreamToResponse para enviar o stream
      pipeUIMessageStreamToResponse({ stream, response: res });

      return agentResponse;
    } catch (error) {
      this.logger.error(`❌ Erro no stream com Agno:`, error);
      throw error;
    }
  }
}
