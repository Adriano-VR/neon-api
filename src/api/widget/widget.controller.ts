import {
  Controller,
  Get,
  Param,
  HttpCode,
  HttpStatus,
  Header,
  NotFoundException,
  Query,
} from '@nestjs/common';
import { DEFAULT_WIDGET_CONFIG } from './widget.config';
import { PrismaService } from '../../prisma/prisma.service';
import { WidgetContactService } from './widget-contact.service';

/**
 * Controller público para widget
 * Permite acesso às configurações do widget sem autenticação
 */
@Controller('widget')
export class WidgetController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly widgetContactService: WidgetContactService,
  ) {}

  /**
   * GET /widget/:agentId
   * Retorna as configurações do widget para um agente específico
   */
  @Get(':agentId')
  @HttpCode(HttpStatus.OK)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  async getWidgetConfig(@Param('agentId') agentId: string) {
    try {
      console.log(
        '🎨 WidgetController - Buscando configurações do widget para agente:',
        agentId,
      );

      // Buscar o agente no banco de dados
      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        select: {
          id: true,
          name: true,
          slug: true,
          widget: true,
        },
      });

      if (!agent) {
        console.log('❌ WidgetController - Agente não encontrado:', agentId);
        throw new NotFoundException(`Agente com ID ${agentId} não encontrado`);
      }

      // Mesclar configurações padrão com as configurações do agente
      const agentWidgetConfig = (agent.widget as any) || {};
      const widgetConfig = {
        ...DEFAULT_WIDGET_CONFIG,
        ...agentWidgetConfig,
      };

      // Retornar configurações com informações básicas do agente
      const response = {
        agentId: agent.id,
        agentName: agent.name,
        agentSlug: agent.slug,
        config: widgetConfig,
        timestamp: new Date().toISOString(),
      };

      console.log(
        '✅ WidgetController - Configurações retornadas com sucesso:',
        {
          agentId: agent.id,
          agentName: agent.name,
          primaryColor: widgetConfig.primaryColor,
        },
      );
      return response;
    } catch (error) {
      console.error(
        '❌ WidgetController - Erro ao buscar configurações do widget:',
        error,
      );
      throw error;
    }
  }

  /**
   * GET /widget/:agentId/contact
   * Recupera contato existente baseado no IP ou userId
   */
  @Get(':agentId/contact')
  @HttpCode(HttpStatus.OK)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  async getWidgetContact(
    @Param('agentId') agentId: string,
    @Query('userId') userId?: string,
    @Query('ipAddress') ipAddress?: string,
  ) {
    try {
      console.log('🔍 WidgetController - Buscando contato existente:', {
        agentId,
        userId,
        ipAddress,
      });

      // Verificar se o agente existe
      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        select: { id: true, name: true },
      });

      if (!agent) {
        throw new NotFoundException(`Agente com ID ${agentId} não encontrado`);
      }

      let contact: any = null;

      // Buscar por userId primeiro (mais específico)
      if (userId) {
        contact = await this.widgetContactService.findContact(agentId, userId);
        console.log(
          '🔍 Busca por userId:',
          contact ? 'encontrado' : 'não encontrado',
        );
      }

      // Se não encontrou por userId e tem IP, buscar por IP
      if (!contact && ipAddress) {
        contact = await this.prisma.widgetContact.findFirst({
          where: {
            agentId,
            ipAddress,
          },
          include: {
            messages: {
              orderBy: { timestamp: 'desc' },
              take: 10,
            },
          },
        });
        console.log(
          '🔍 Busca por IP:',
          contact ? 'encontrado' : 'não encontrado',
        );
      }

      const response = {
        agent: {
          id: agent.id,
          name: agent.name,
        },
        contact,
        found: !!contact,
        timestamp: new Date().toISOString(),
      };

      console.log('✅ WidgetController - Contato retornado:', {
        found: !!contact,
        contactId: contact?.id || null,
      });

      return response;
    } catch (error) {
      console.error('❌ WidgetController - Erro ao buscar contato:', error);
      throw error;
    }
  }

  /**
   * GET /widget/:agentId/history
   * Busca histórico de conversas do widget para um usuário
   */
  @Get(':agentId/history')
  @HttpCode(HttpStatus.OK)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  async getWidgetHistory(
    @Param('agentId') agentId: string,
    @Query('userId') userId: string,
  ) {
    try {
      console.log('📚 WidgetController - Buscando histórico do widget:', {
        agentId,
        userId,
      });

      // Buscar contato por userId (identificador único do localStorage)
      let contact: any = null;

      // Buscar por userId (identificador único salvo no localStorage)
      contact = await this.prisma.widgetContact.findUnique({
        where: {
          agentId_userId: {
            agentId,
            userId,
          },
        },
        include: {
          messages: {
            orderBy: { timestamp: 'asc' },
            take: 50, // Últimas 50 mensagens
          },
        },
      });

      // Se não encontrou por userId, tentar buscar por IP (apenas se não for 127.0.0.1)
      if (!contact) {
        console.log(
          '🔍 WidgetController - Contato não encontrado por userId, buscando por IP...',
        );

        contact = await this.prisma.widgetContact.findFirst({
          where: {
            agentId,
            ipAddress: {
              not: '127.0.0.1', // Ignorar IPs locais
            },
          },
          include: {
            messages: {
              orderBy: { timestamp: 'asc' },
              take: 50,
            },
          },
          orderBy: {
            lastVisit: 'desc', // Pegar o mais recente
          },
        });
      }

      if (!contact) {
        console.log('⚠️ WidgetController - Contato não encontrado');
        return {
          contact: null,
          threads: [],
          messages: [],
          timestamp: new Date().toISOString(),
        };
      }

      // Buscar threads associadas ao contato
      const threads = await this.prisma.thread.findMany({
        where: {
          agents: {
            some: {
              id: agentId,
            },
          },
          members: {
            some: {
              entity: 'CONTACT',
              entityId: contact.id,
            },
          },
        },
        include: {
          dialogs: {
            orderBy: { timestamp: 'asc' },
            take: 50, // Últimas 50 mensagens por thread
          },
        },
        orderBy: {
          updatedAt: 'desc',
        },
      });

      // Converter dialogs para formato de mensagens
      const messages = threads
        .flatMap((thread) =>
          thread.dialogs.map((dialog) => ({
            id: dialog.id,
            role:
              (dialog.sender as any)?.entity === 'CONTACT'
                ? 'USER'
                : 'AGENT',
            content: (dialog.content as any)?.payload?.text || '',
            timestamp: dialog.timestamp || new Date(),
            threadId: thread.id,
          })),
        )
        .sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
        );

      const response = {
        contact: {
          id: contact.id,
          userId: contact.userId,
          visitCount: contact.visitCount,
          lastVisit: contact.lastVisit,
        },
        threads: threads.map((thread) => ({
          id: thread.id,
          title: thread.title,
          updatedAt: thread.updatedAt,
        })),
        messages,
        messagesCount: messages.length,
        timestamp: new Date().toISOString(),
      };

      console.log('✅ WidgetController - Histórico retornado:', {
        contactId: contact.id,
        threadsCount: threads.length,
        messagesCount: messages.length,
      });

      return response;
    } catch (error) {
      console.error('❌ WidgetController - Erro ao buscar histórico:', error);
      throw error;
    }
  }

  /**
   * GET /widget/:agentId/contact/:contactId
   * Busca um contato específico e suas threads associadas
   */
  @Get(':agentId/contact/:contactId')
  @HttpCode(HttpStatus.OK)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  async getWidgetContactDetails(
    @Param('agentId') agentId: string,
    @Param('contactId') contactId: string,
  ) {
    try {
      console.log('🔍 WidgetController - Buscando detalhes do contato:', {
        agentId,
        contactId,
      });

      // Buscar contato
      const contact = await this.prisma.widgetContact.findUnique({
        where: { id: contactId },
        include: {
          messages: {
            orderBy: { timestamp: 'desc' },
            take: 20,
          },
        },
      });

      if (!contact) {
        throw new NotFoundException(
          `Contato com ID ${contactId} não encontrado`,
        );
      }

      // Buscar threads associadas ao contato
      const threads = await this.prisma.thread.findMany({
        where: {
          agents: {
            some: {
              id: agentId,
            },
          },
          members: {
            some: {
              entity: 'CONTACT',
              entityId: contactId,
            },
          },
        },
        include: {
          members: {
            where: {
              entity: 'CONTACT',
              entityId: contactId,
            },
          },
          agents: true,
          dialogs: {
            orderBy: { timestamp: 'desc' },
            take: 10,
          },
        },
        orderBy: {
          updatedAt: 'desc',
        },
      });

      const response = {
        contact,
        threads,
        threadsCount: threads.length,
        timestamp: new Date().toISOString(),
      };

      console.log('✅ WidgetController - Detalhes do contato retornados:', {
        contactId: contact.id,
        threadsCount: threads.length,
      });

      return response;
    } catch (error) {
      console.error(
        '❌ WidgetController - Erro ao buscar detalhes do contato:',
        error,
      );
      throw error;
    }
  }
}
