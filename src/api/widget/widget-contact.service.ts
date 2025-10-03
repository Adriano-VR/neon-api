import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { WidgetContact, WidgetMessage, MessageRole } from '@prisma/client';

export interface CreateWidgetContactData {
  agentId: string;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  country?: string;
  city?: string;
  region?: string;
  timezone?: string;
  language?: string;
  referrer?: string;
  metadata?: any;
}

export interface CreateWidgetMessageData {
  widgetContactId: string;
  message: string;
  role: MessageRole;
  metadata?: any;
}

@Injectable()
export class WidgetContactService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Criar ou atualizar contato do widget
   */
  async createOrUpdateContact(
    data: CreateWidgetContactData,
  ): Promise<WidgetContact> {
    console.log('🎨 WidgetContactService - Criando/atualizando contato:', {
      agentId: data.agentId,
      userId: data.userId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent?.substring(0, 50) + '...',
      referrer: data.referrer,
      metadata: data.metadata,
    });

    try {
      // Usar transação para garantir que o contato seja salvo
      const result = await this.prisma.$transaction(async (tx) => {
        // Verificar se o contato já existe
        console.log('🔍 WidgetContactService - Buscando contato existente:', {
          agentId: data.agentId,
          userId: data.userId,
          fingerprint: data.metadata?.visitorFingerprint,
        });

        // Buscar contato por userId (identificador único do localStorage)
        let existingContact: any = null;

        // Buscar por userId (identificador único salvo no localStorage)
        existingContact = await tx.widgetContact.findUnique({
          where: {
            agentId_userId: {
              agentId: data.agentId,
              userId: data.userId,
            },
          },
        });

        // Se não encontrou por userId, tentar buscar por IP (apenas se não for 127.0.0.1)
        if (
          !existingContact &&
          data.ipAddress &&
          data.ipAddress !== '127.0.0.1'
        ) {
          console.log(
            '🔍 WidgetContactService - Contato não encontrado por userId, buscando por IP:',
            data.ipAddress,
          );

          existingContact = await tx.widgetContact.findFirst({
            where: {
              agentId: data.agentId,
              ipAddress: data.ipAddress,
            },
          });
        }

        console.log('🔍 WidgetContactService - Resultado da busca:', {
          found: !!existingContact,
          contactId: existingContact?.id,
          agentId: existingContact?.agentId,
          userId: existingContact?.userId,
          ipAddress: existingContact?.ipAddress,
          visitCount: existingContact?.visitCount,
        });

        if (existingContact) {
          // Atualizar contato existente
          const updatedContact = await tx.widgetContact.update({
            where: {
              id: existingContact.id,
            },
            data: {
              lastVisit: new Date(),
              visitCount: existingContact.visitCount + 1,
              ipAddress: data.ipAddress || existingContact.ipAddress,
              userAgent: data.userAgent || existingContact.userAgent,
              country: data.country || existingContact.country,
              city: data.city || existingContact.city,
              region: data.region || existingContact.region,
              timezone: data.timezone || existingContact.timezone,
              language: data.language || existingContact.language,
              referrer: data.referrer || existingContact.referrer,
              metadata: {
                ...(typeof existingContact.metadata === 'object' &&
                existingContact.metadata !== null
                  ? existingContact.metadata
                  : {}),
                ...(data.metadata || {}),
              },
            },
          });

          console.log('✅ WidgetContactService - Contato atualizado:', {
            id: updatedContact.id,
            agentId: updatedContact.agentId,
            userId: updatedContact.userId,
            ipAddress: updatedContact.ipAddress,
            visitCount: updatedContact.visitCount,
            lastVisit: updatedContact.lastVisit,
          });

          return updatedContact;
        } else {
          // Criar novo contato
          console.log('🆕 WidgetContactService - Criando novo contato:', {
            agentId: data.agentId,
            userId: data.userId,
            ipAddress: data.ipAddress,
          });

          const newContact = await tx.widgetContact.create({
            data: {
              agentId: data.agentId,
              userId: data.userId,
              ipAddress: data.ipAddress,
              userAgent: data.userAgent,
              country: data.country,
              city: data.city,
              region: data.region,
              timezone: data.timezone,
              language: data.language,
              referrer: data.referrer,
              metadata: data.metadata || {},
            },
          });

          console.log('✅ WidgetContactService - Novo contato criado:', {
            id: newContact.id,
            agentId: newContact.agentId,
            userId: newContact.userId,
            ipAddress: newContact.ipAddress,
          });

          return newContact;
        }
      });

      console.log('🎯 WidgetContactService - Transação concluída:', {
        id: result.id,
        agentId: result.agentId,
        userId: result.userId,
      });

      return result;
    } catch (error) {
      console.error(
        '❌ WidgetContactService - Erro ao criar/atualizar contato:',
        error,
      );
      throw error;
    }
  }

  /**
   * Buscar contato por agentId e userId
   */
  async findContact(
    agentId: string,
    userId: string,
  ): Promise<WidgetContact | null> {
    try {
      return await this.prisma.widgetContact.findUnique({
        where: {
          agentId_userId: {
            agentId,
            userId,
          },
        },
        include: {
          messages: {
            orderBy: {
              timestamp: 'desc',
            },
            take: 10, // Últimas 10 mensagens
          },
        },
      });
    } catch (error) {
      console.error('❌ WidgetContactService - Erro ao buscar contato:', error);
      throw error;
    }
  }

  /**
   * Criar mensagem do widget
   */
  async createMessage(data: CreateWidgetMessageData): Promise<WidgetMessage> {
    console.log('💬 WidgetContactService - Criando mensagem:', {
      widgetContactId: data.widgetContactId,
      role: data.role,
      messageLength: data.message.length,
    });

    try {
      const message = await this.prisma.widgetMessage.create({
        data: {
          widgetContactId: data.widgetContactId,
          message: data.message,
          role: data.role,
          metadata: data.metadata || {},
        },
      });

      console.log('✅ WidgetContactService - Mensagem criada:', message.id);
      return message;
    } catch (error) {
      console.error('❌ WidgetContactService - Erro ao criar mensagem:', error);
      throw error;
    }
  }

  /**
   * Buscar mensagens de um contato
   */
  async getContactMessages(
    widgetContactId: string,
    limit: number = 50,
  ): Promise<WidgetMessage[]> {
    try {
      return await this.prisma.widgetMessage.findMany({
        where: {
          widgetContactId,
        },
        orderBy: {
          timestamp: 'asc',
        },
        take: limit,
      });
    } catch (error) {
      console.error(
        '❌ WidgetContactService - Erro ao buscar mensagens:',
        error,
      );
      throw error;
    }
  }

  /**
   * Buscar estatísticas de contatos por agente
   */
  async getContactStats(agentId: string) {
    try {
      const [totalContacts, activeContacts, totalMessages] = await Promise.all([
        this.prisma.widgetContact.count({
          where: { agentId },
        }),
        this.prisma.widgetContact.count({
          where: {
            agentId,
            isActive: true,
          },
        }),
        this.prisma.widgetMessage.count({
          where: {
            widgetContact: {
              agentId,
            },
          },
        }),
      ]);

      return {
        totalContacts,
        activeContacts,
        totalMessages,
      };
    } catch (error) {
      console.error(
        '❌ WidgetContactService - Erro ao buscar estatísticas:',
        error,
      );
      throw error;
    }
  }

  /**
   * Extrair informações de geolocalização do IP
   */
  async getLocationFromIP(ipAddress: string): Promise<{
    country?: string;
    city?: string;
    region?: string;
  }> {
    try {
      // TODO: Implementar integração com serviço de geolocalização
      // Por enquanto, retornar dados vazios
      console.log('🌍 WidgetContactService - IP recebido:', ipAddress);
      return {};
    } catch (error) {
      console.error(
        '❌ WidgetContactService - Erro ao obter localização:',
        error,
      );
      return {};
    }
  }
}
