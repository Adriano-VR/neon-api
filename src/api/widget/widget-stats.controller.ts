import {
  Controller,
  Get,
  Param,
  HttpCode,
  HttpStatus,
  Header,
  NotFoundException,
} from '@nestjs/common';
import { WidgetContactService } from './widget-contact.service';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Controller para estatísticas do widget
 * Permite acesso às estatísticas dos contatos do widget
 */
@Controller('widget/stats')
export class WidgetStatsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly widgetContactService: WidgetContactService
  ) {}

  /**
   * GET /widget/stats/:agentId
   * Retorna estatísticas dos contatos do widget para um agente específico
   */
  @Get(':agentId')
  @HttpCode(HttpStatus.OK)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  async getWidgetStats(@Param('agentId') agentId: string) {
    try {
      console.log('📊 WidgetStatsController - Buscando estatísticas para agente:', agentId);

      // Verificar se o agente existe
      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
        },
      });

      if (!agent) {
        throw new NotFoundException(`Agente com ID ${agentId} não encontrado`);
      }

      // Buscar estatísticas
      const stats = await this.widgetContactService.getContactStats(agentId);

      // Buscar contatos recentes
      const recentContacts = await this.prisma.widgetContact.findMany({
        where: { agentId },
        orderBy: { lastVisit: 'desc' },
        take: 10,
        select: {
          id: true,
          userId: true,
          ipAddress: true,
          country: true,
          city: true,
          firstVisit: true,
          lastVisit: true,
          visitCount: true,
          _count: {
            select: {
              messages: true,
            },
          },
        },
      });

      // Buscar mensagens recentes
      const recentMessages = await this.prisma.widgetMessage.findMany({
        where: {
          widgetContact: {
            agentId,
          },
        },
        orderBy: { timestamp: 'desc' },
        take: 20,
        select: {
          id: true,
          message: true,
          role: true,
          timestamp: true,
          widgetContact: {
            select: {
              userId: true,
              ipAddress: true,
            },
          },
        },
      });

      const response = {
        agent: {
          id: agent.id,
          name: agent.name,
          slug: agent.slug,
          status: agent.status,
        },
        stats,
        recentContacts,
        recentMessages,
        timestamp: new Date().toISOString(),
      };

      console.log('✅ WidgetStatsController - Estatísticas retornadas:', {
        totalContacts: stats.totalContacts,
        activeContacts: stats.activeContacts,
        totalMessages: stats.totalMessages,
      });

      return response;
    } catch (error) {
      console.error('❌ WidgetStatsController - Erro ao buscar estatísticas:', error);
      throw error;
    }
  }

  /**
   * GET /widget/stats/:agentId/contacts
   * Retorna lista de contatos do widget para um agente específico
   */
  @Get(':agentId/contacts')
  @HttpCode(HttpStatus.OK)
  @Header('Access-Control-Allow-Origin', '*')
  @Header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  @Header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  async getWidgetContacts(@Param('agentId') agentId: string) {
    try {
      console.log('👥 WidgetStatsController - Buscando contatos para agente:', agentId);

      // Verificar se o agente existe
      const agent = await this.prisma.agent.findUnique({
        where: { id: agentId },
        select: {
          id: true,
          name: true,
        },
      });

      if (!agent) {
        throw new NotFoundException(`Agente com ID ${agentId} não encontrado`);
      }

      // Buscar contatos
      const contacts = await this.prisma.widgetContact.findMany({
        where: { agentId },
        orderBy: { lastVisit: 'desc' },
        include: {
          messages: {
            orderBy: { timestamp: 'desc' },
            take: 5, // Últimas 5 mensagens por contato
          },
        },
      });

      const response = {
        agent: {
          id: agent.id,
          name: agent.name,
        },
        contacts,
        total: contacts.length,
        timestamp: new Date().toISOString(),
      };

      console.log('✅ WidgetStatsController - Contatos retornados:', contacts.length);
      return response;
    } catch (error) {
      console.error('❌ WidgetStatsController - Erro ao buscar contatos:', error);
      throw error;
    }
  }
}
