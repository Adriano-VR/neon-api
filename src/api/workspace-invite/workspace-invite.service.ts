import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class WorkspaceInviteService {
  constructor(private readonly prisma: PrismaService) {}

  async getInviteByToken(token: string) {
    console.log(
      '🔍 [WorkspaceInviteService] Buscando convite por token:',
      token,
    );

    try {
      const invite = await this.prisma.workspaceInvite.findUnique({
        where: { token },
        include: {
          workspace: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          invitedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      if (!invite) {
        console.log('❌ [WorkspaceInviteService] Convite não encontrado');
        throw new NotFoundException('Convite não encontrado');
      }

      // Verificar se o convite expirou
      if (invite.expiresAt < new Date()) {
        console.log('❌ [WorkspaceInviteService] Convite expirado');
        throw new BadRequestException('Este convite expirou');
      }

      console.log('✅ [WorkspaceInviteService] Convite encontrado:', invite.id);

      // Retornar dados formatados para o frontend
      return {
        id: invite.id,
        email: invite.email,
        workspaceId: invite.workspaceId,
        workspaceName: invite.workspace.name,
        role: invite.role,
        message: invite.message,
        inviterName: invite.invitedBy.name,
        expiresAt: invite.expiresAt.toISOString(),
        status: invite.status,
        workspace: invite.workspace,
      };
    } catch (error) {
      console.error(
        '❌ [WorkspaceInviteService] Erro ao buscar convite:',
        error,
      );
      throw error;
    }
  }

  async acceptInvite(token: string, currentUserId: string) {
    console.log('✅ [WorkspaceInviteService] Aceitando convite');
    console.log('🔑 [WorkspaceInviteService] Token:', token);
    console.log('👤 [WorkspaceInviteService] Usuário atual:', currentUserId);

    try {
      // Buscar o convite
      const invite = await this.prisma.workspaceInvite.findUnique({
        where: { token },
        include: {
          workspace: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      if (!invite) {
        console.log('❌ [WorkspaceInviteService] Convite não encontrado');
        throw new NotFoundException('Convite não encontrado');
      }

      // Verificar se o convite expirou
      if (invite.expiresAt < new Date()) {
        console.log('❌ [WorkspaceInviteService] Convite expirado');
        throw new BadRequestException('Este convite expirou');
      }

      // Verificar se o convite já foi aceito
      if (invite.status === 'ACCEPTED') {
        console.log('❌ [WorkspaceInviteService] Convite já foi aceito');
        throw new ConflictException('Este convite já foi aceito');
      }

      // Verificar se o usuário já é membro do workspace
      const existingMember = await this.prisma.workspaceMember.findUnique({
        where: {
          profileId_workspaceId: {
            profileId: currentUserId,
            workspaceId: invite.workspaceId,
          },
        },
      });

      if (existingMember) {
        console.log(
          '❌ [WorkspaceInviteService] Usuário já é membro do workspace',
        );
        throw new ConflictException('Você já é membro deste workspace');
      }

      // Buscar o perfil do usuário atual
      const userProfile = await this.prisma.profile.findUnique({
        where: { id: currentUserId },
      });

      if (!userProfile) {
        console.log(
          '❌ [WorkspaceInviteService] Perfil do usuário não encontrado',
        );
        throw new NotFoundException('Perfil do usuário não encontrado');
      }

      // Verificar se o email do convite corresponde ao email do usuário
      if (invite.email !== userProfile.email) {
        console.log('❌ [WorkspaceInviteService] Email não corresponde');
        console.log(
          '📧 [WorkspaceInviteService] Email do convite:',
          invite.email,
        );
        console.log(
          '📧 [WorkspaceInviteService] Email do usuário:',
          userProfile.email,
        );
        throw new BadRequestException('Este convite não é para o seu email');
      }

      // Usar transação para garantir consistência
      const result = await this.prisma.$transaction(async (tx) => {
        // Criar o membro do workspace
        const member = await tx.workspaceMember.create({
          data: {
            profileId: currentUserId,
            workspaceId: invite.workspaceId,
            role: invite.role,
            status: 'ACTIVE',
          },
          include: {
            profile: {
              select: {
                id: true,
                name: true,
                email: true,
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

        // Atualizar o status do convite para aceito
        await tx.workspaceInvite.update({
          where: { id: invite.id },
          data: {
            status: 'ACCEPTED',
            updatedAt: new Date(),
          },
        });

        return member;
      });

      console.log('✅ [WorkspaceInviteService] Convite aceito com sucesso');
      console.log('👥 [WorkspaceInviteService] Membro criado:', result.id);

      return {
        success: true,
        message: 'Convite aceito com sucesso',
        member: {
          id: result.id,
          role: result.role,
          status: result.status,
        },
        workspace: result.workspace,
      };
    } catch (error) {
      console.error(
        '❌ [WorkspaceInviteService] Erro ao aceitar convite:',
        error,
      );
      throw error;
    }
  }
}
