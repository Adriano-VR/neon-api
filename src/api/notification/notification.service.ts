import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ModelQuery } from 'src/types/infTypes';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Buscar todas as notificações com filtros
   */
  async findAll(query: any) {
    try {
      console.log(
        '🔔 NotificationService - Buscando notificações com query:',
        query,
      );

      const { where, orderBy, take, skip, include } = query;

      const notifications = await this.prisma.notification.findMany({
        where,
        orderBy: orderBy || { createdAt: 'desc' },
        take: take || 50,
        skip: skip || 0,
        include: include || {
          profile: {
            select: {
              id: true,
              name: true,
              email: true,
              profilePicture: true,
            },
          },
          workspace: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      console.log(
        '✅ NotificationService - Notificações encontradas:',
        notifications.length,
      );
      return notifications;
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao buscar notificações:',
        error,
      );
      throw error;
    }
  }

  /**
   * Contar notificações
   */
  async count(query: ModelQuery<'Notification'>) {
    try {
      console.log('🔔 NotificationService - Contando notificações');

      const { where } = query;

      const count = await this.prisma.notification.count({
        where,
      });

      console.log('✅ NotificationService - Total de notificações:', count);
      return count;
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao contar notificações:',
        error,
      );
      throw error;
    }
  }

  /**
   * Buscar uma notificação específica
   */
  async findOne(id: string, userId: string) {
    try {
      console.log('🔔 NotificationService - Buscando notificação:', id);

      const notification = await this.prisma.notification.findFirst({
        where: {
          id,
          profileId: userId,
        },
        include: {
          profile: {
            select: {
              id: true,
              name: true,
              email: true,
              profilePicture: true,
            },
          },
          workspace: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      if (!notification) {
        console.log('❌ NotificationService - Notificação não encontrada');
        throw new NotFoundException('Notificação não encontrada');
      }

      console.log('✅ NotificationService - Notificação encontrada');
      return notification;
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao buscar notificação:',
        error,
      );
      throw error;
    }
  }

  /**
   * Criar uma nova notificação
   */
  async create(data: any) {
    try {
      console.log('🔔 NotificationService - Criando notificação:', data);

      const notification = await this.prisma.notification.create({
        data: {
          type: data.type,
          title: data.title,
          message: data.message,
          profileId: data.profileId,
          workspaceId: data.workspaceId,
          data: data.data || {},
          isRead: false,
        },
        include: {
          profile: {
            select: {
              id: true,
              name: true,
              email: true,
              profilePicture: true,
            },
          },
          workspace: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      console.log(
        '✅ NotificationService - Notificação criada:',
        notification.id,
      );
      return notification;
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao criar notificação:',
        error,
      );
      throw error;
    }
  }

  /**
   * Atualizar uma notificação
   */
  async update(id: string, data: any, userId: string) {
    try {
      console.log('🔔 NotificationService - Atualizando notificação:', id);

      // Verificar se a notificação existe e pertence ao usuário
      const existingNotification = await this.prisma.notification.findFirst({
        where: {
          id,
          profileId: userId,
        },
      });

      if (!existingNotification) {
        console.log('❌ NotificationService - Notificação não encontrada');
        throw new NotFoundException('Notificação não encontrada');
      }

      const notification = await this.prisma.notification.update({
        where: { id },
        data: {
          ...data,
          updatedAt: new Date(),
        },
        include: {
          profile: {
            select: {
              id: true,
              name: true,
              email: true,
              profilePicture: true,
            },
          },
          workspace: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      console.log('✅ NotificationService - Notificação atualizada');
      return notification;
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao atualizar notificação:',
        error,
      );
      throw error;
    }
  }

  /**
   * Marcar notificação como lida
   */
  async markAsRead(id: string, userId: string) {
    try {
      console.log(
        '🔔 NotificationService - Marcando notificação como lida:',
        id,
      );

      // Verificar se a notificação existe e pertence ao usuário
      const existingNotification = await this.prisma.notification.findFirst({
        where: {
          id,
          profileId: userId,
        },
      });

      if (!existingNotification) {
        console.log('❌ NotificationService - Notificação não encontrada');
        throw new NotFoundException('Notificação não encontrada');
      }

      const notification = await this.prisma.notification.update({
        where: { id },
        data: {
          isRead: true,
          updatedAt: new Date(),
        },
        include: {
          profile: {
            select: {
              id: true,
              name: true,
              email: true,
              profilePicture: true,
            },
          },
          workspace: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      console.log('✅ NotificationService - Notificação marcada como lida');
      return notification;
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao marcar notificação como lida:',
        error,
      );
      throw error;
    }
  }

  /**
   * Marcar todas as notificações como lidas
   */
  async markAllAsRead(userId: string) {
    try {
      console.log(
        '🔔 NotificationService - Marcando todas as notificações como lidas',
      );

      const result = await this.prisma.notification.updateMany({
        where: {
          profileId: userId,
          isRead: false,
        },
        data: {
          isRead: true,
          updatedAt: new Date(),
        },
      });

      console.log(
        '✅ NotificationService - Notificações marcadas como lidas:',
        result.count,
      );
      return { updatedCount: result.count };
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao marcar todas as notificações como lidas:',
        error,
      );
      throw error;
    }
  }

  /**
   * Deletar uma notificação
   */
  async remove(id: string, userId: string) {
    try {
      console.log('🔔 NotificationService - Deletando notificação:', id);

      // Verificar se a notificação existe e pertence ao usuário
      const existingNotification = await this.prisma.notification.findFirst({
        where: {
          id,
          profileId: userId,
        },
      });

      if (!existingNotification) {
        console.log('❌ NotificationService - Notificação não encontrada');
        throw new NotFoundException('Notificação não encontrada');
      }

      await this.prisma.notification.delete({
        where: { id },
      });

      console.log('✅ NotificationService - Notificação deletada');
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao deletar notificação:',
        error,
      );
      throw error;
    }
  }

  /**
   * Criar notificação de agente criado
   */
  async createAgentCreatedNotification(
    workspaceId: string,
    profileId: string,
    agentName: string,
  ) {
    try {
      console.log(
        '🔔 NotificationService - Criando notificação de agente criado',
      );

      return await this.create({
        type: 'agent_created',
        title: 'Novo agente criado',
        message: `Agente "${agentName}" foi criado com sucesso`,
        profileId,
        workspaceId,
        data: {
          agentName,
          action: 'created',
        },
      });
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao criar notificação de agente:',
        error,
      );
      throw error;
    }
  }

  /**
   * Criar notificação de project atualizado
   */
  async createProjectUpdatedNotification(
    workspaceId: string,
    profileId: string,
    projectName: string,
  ) {
    try {
      console.log(
        '🔔 NotificationService - Criando notificação de project atualizado',
      );

      return await this.create({
        type: 'project_updated',
        title: 'Project atualizado',
        message: `Project "${projectName}" foi modificado`,
        profileId,
        workspaceId,
        data: {
          projectName,
          action: 'updated',
        },
      });
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao criar notificação de project:',
        error,
      );
      throw error;
    }
  }

  /**
   * Criar notificação de contato adicionado
   */
  async createContactAddedNotification(
    workspaceId: string,
    profileId: string,
    contactName: string,
  ) {
    try {
      console.log(
        '🔔 NotificationService - Criando notificação de contato adicionado',
      );

      return await this.create({
        type: 'contact_added',
        title: 'Novo contato adicionado',
        message: `Contato "${contactName}" foi adicionado ao workspace`,
        profileId,
        workspaceId,
        data: {
          contactName,
          action: 'added',
        },
      });
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao criar notificação de contato:',
        error,
      );
      throw error;
    }
  }

  /**
   * Criar notificação de flow criado
   */
  async createFlowCreatedNotification(
    workspaceId: string,
    profileId: string,
    flowName: string,
  ) {
    try {
      console.log(
        '🔔 NotificationService - Criando notificação de flow criado',
      );

      return await this.create({
        type: 'flow_created',
        title: 'Novo flow criado',
        message: `Flow "${flowName}" foi criado com sucesso`,
        profileId,
        workspaceId,
        data: {
          flowName,
          action: 'created',
        },
      });
    } catch (error) {
      console.error(
        '❌ NotificationService - Erro ao criar notificação de flow:',
        error,
      );
      throw error;
    }
  }
}
