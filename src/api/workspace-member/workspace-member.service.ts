import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EmailService } from '../../services/email.service';
import { CreateWorkspaceMemberDto } from './dto/create-workspace-member';
import { randomUUID } from 'crypto';

@Injectable()
export class WorkspaceMemberService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async addMember(createDto: CreateWorkspaceMemberDto, currentUserId: string) {
    console.log('🚀 [WorkspaceMemberService] Adicionando membro ao workspace');
    console.log('📋 [WorkspaceMemberService] Dados:', createDto);
    console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);

    // Verificar se o workspace existe
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: createDto.workspaceId },
      include: { members: true },
    });

    if (!workspace) {
      console.log(
        '❌ [WorkspaceMemberService] Workspace não encontrado:',
        createDto.workspaceId,
      );
      throw new NotFoundException('Workspace não encontrado');
    }

    // Verificar se o usuário atual tem permissão para adicionar membros
    const currentMember = workspace.members.find(
      (member) => member.profileId === currentUserId,
    );

    if (!currentMember || currentMember.role !== 'ADMIN') {
      console.log(
        '❌ [WorkspaceMemberService] Usuário sem permissão para adicionar membros',
      );
      throw new ForbiddenException(
        'Você não tem permissão para adicionar membros a este workspace',
      );
    }

    // Verificar se o perfil existe
    const profile = await this.prisma.profile.findUnique({
      where: { id: createDto.profileId },
    });

    if (!profile) {
      console.log(
        '❌ [WorkspaceMemberService] Perfil não encontrado:',
        createDto.profileId,
      );
      throw new NotFoundException('Perfil não encontrado');
    }

    // Verificar se o membro já existe
    const existingMember = await this.prisma.workspaceMember.findUnique({
      where: {
        profileId_workspaceId: {
          profileId: createDto.profileId,
          workspaceId: createDto.workspaceId,
        },
      },
    });

    if (existingMember) {
      console.log('❌ [WorkspaceMemberService] Membro já existe no workspace');
      throw new ConflictException('Este usuário já é membro deste workspace');
    }

    // Criar o membro
    console.log('✅ [WorkspaceMemberService] Criando membro no banco de dados');
    const member = await this.prisma.workspaceMember.create({
      data: {
        profileId: createDto.profileId,
        workspaceId: createDto.workspaceId,
        role: createDto.role,
        status: createDto.status === 'removed' ? 'REMOVED' : createDto.status,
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
      },
    });

    console.log(
      '✅ [WorkspaceMemberService] Membro criado com sucesso:',
      member.id,
    );
    return member;
  }

  async getMembers(workspaceId: string, currentUserId: string) {
    console.log('🚀 [WorkspaceMemberService] Listando membros do workspace');
    console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
    console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);

    // Verificar se o workspace existe
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { members: true },
    });

    if (!workspace) {
      console.log(
        '❌ [WorkspaceMemberService] Workspace não encontrado:',
        workspaceId,
      );
      throw new NotFoundException('Workspace não encontrado');
    }

    // Verificar se o usuário atual é membro do workspace
    const currentMember = workspace.members.find(
      (member) => member.profileId === currentUserId,
    );

    if (!currentMember) {
      console.log(
        '❌ [WorkspaceMemberService] Usuário não é membro do workspace',
      );
      throw new ForbiddenException('Você não tem acesso a este workspace');
    }

    // Buscar todos os membros com informações do perfil
    const members = await this.prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: {
        profile: {
          select: {
            id: true,
            name: true,
            email: true,
            profilePicture: true,
          },
        },
      },
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
    });

    console.log(
      '✅ [WorkspaceMemberService] Membros encontrados:',
      members.length,
    );
    return members;
  }

  async removeMember(
    workspaceId: string,
    memberId: string,
    currentUserId: string,
  ) {
    console.log('🚀 [WorkspaceMemberService] Removendo membro do workspace');
    console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
    console.log('👤 [WorkspaceMemberService] Member ID:', memberId);
    console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);

    // Verificar se o workspace existe
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { members: true },
    });

    if (!workspace) {
      console.log(
        '❌ [WorkspaceMemberService] Workspace não encontrado:',
        workspaceId,
      );
      throw new NotFoundException('Workspace não encontrado');
    }

    // Verificar se o usuário atual tem permissão para remover membros
    const currentMember = workspace.members.find(
      (member) => member.profileId === currentUserId,
    );

    if (!currentMember || currentMember.role !== 'ADMIN') {
      console.log(
        '❌ [WorkspaceMemberService] Usuário sem permissão para remover membros',
      );
      throw new ForbiddenException(
        'Você não tem permissão para remover membros deste workspace',
      );
    }

    // Verificar se o membro a ser removido existe
    const memberToRemove = await this.prisma.workspaceMember.findUnique({
      where: { id: memberId },
      include: { profile: true },
    });

    if (!memberToRemove) {
      console.log(
        '❌ [WorkspaceMemberService] Membro não encontrado:',
        memberId,
      );
      throw new NotFoundException('Membro não encontrado');
    }

    // Verificar se o membro pertence ao workspace correto
    if (memberToRemove.workspaceId !== workspaceId) {
      console.log(
        '❌ [WorkspaceMemberService] Membro não pertence ao workspace',
      );
      throw new NotFoundException('Membro não pertence a este workspace');
    }

    // Impedir que o usuário remova a si mesmo se for o único admin
    if (memberToRemove.profileId === currentUserId) {
      const adminMembers = workspace.members.filter(
        (member) => member.role === 'ADMIN',
      );

      if (adminMembers.length === 1) {
        console.log(
          '❌ [WorkspaceMemberService] Não é possível remover o único admin do workspace',
        );
        throw new ForbiddenException(
          'Não é possível remover o único administrador do workspace',
        );
      }
    }

    // Remover o membro
    console.log(
      '✅ [WorkspaceMemberService] Removendo membro do banco de dados',
    );
    await this.prisma.workspaceMember.delete({
      where: { id: memberId },
    });

    console.log('✅ [WorkspaceMemberService] Membro removido com sucesso');
    return { message: 'Membro removido com sucesso' };
  }

  async inviteMember(
    workspaceId: string,
    email: string,
    role: 'ADMIN' | 'EDITOR' | 'VIEWER',
    message?: string,
    currentUserId?: string,
  ) {
    console.log('🚀 [WorkspaceMemberService] Enviando convite para membro');
    console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
    console.log('📧 [WorkspaceMemberService] Email:', email);
    console.log('👤 [WorkspaceMemberService] Role:', role);
    console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);

    // Verificar se o workspace existe
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { members: true },
    });

    if (!workspace) {
      console.log(
        '❌ [WorkspaceMemberService] Workspace não encontrado:',
        workspaceId,
      );
      throw new NotFoundException('Workspace não encontrado');
    }

    // Verificar se o usuário atual tem permissão para convidar membros
    if (currentUserId) {
      const currentMember = workspace.members.find(
        (member) => member.profileId === currentUserId,
      );

      if (!currentMember || currentMember.role !== 'ADMIN') {
        console.log(
          '❌ [WorkspaceMemberService] Usuário sem permissão para convidar membros',
        );
        throw new ForbiddenException(
          'Você não tem permissão para convidar membros para este workspace',
        );
      }
    }

    // Verificar se já existe um perfil com este email
    const existingProfile = await this.prisma.profile.findFirst({
      where: { email },
    });

    if (existingProfile) {
      // Se o perfil já existe, verificar se já é membro
      const existingMember = await this.prisma.workspaceMember.findUnique({
        where: {
          profileId_workspaceId: {
            profileId: existingProfile.id,
            workspaceId,
          },
        },
      });

      if (existingMember) {
        console.log(
          '❌ [WorkspaceMemberService] Usuário já é membro do workspace',
        );
        throw new ConflictException('Este usuário já é membro deste workspace');
      }

      // Adicionar o membro diretamente
      console.log(
        '✅ [WorkspaceMemberService] Adicionando usuário existente ao workspace',
      );
      const member = await this.prisma.workspaceMember.create({
        data: {
          profileId: existingProfile.id,
          workspaceId,
          role,
          status: 'ACTIVE',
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
        },
      });

      console.log(
        '✅ [WorkspaceMemberService] Membro adicionado com sucesso:',
        member.id,
      );
      return {
        member,
        type: 'existing_user',
        message: 'Usuário adicionado ao workspace com sucesso',
      };
    }

    // Se o perfil não existe, verificar se já existe um convite
    console.log(
      '✅ [WorkspaceMemberService] Verificando convites existentes...',
    );

    const existingInvite = await this.prisma.workspaceInvite.findUnique({
      where: {
        email_workspaceId: {
          email,
          workspaceId,
        },
      },
    });

    if (existingInvite) {
      console.log(
        '📧 [WorkspaceMemberService] Convite existente encontrado:',
        existingInvite.status,
      );

      // Se o convite está pendente, retornar informação
      if (existingInvite.status === 'PENDING') {
        return {
          invite: existingInvite,
          type: 'existing_pending',
          message:
            'Já existe um convite pendente para este email. Use o botão "Reenviar" para enviar novamente.',
        };
      }

      // Se o convite foi aceito, informar que o usuário já é membro
      if (existingInvite.status === 'ACCEPTED') {
        throw new ConflictException(
          'Este usuário já foi convidado e aceitou o convite',
        );
      }

      // Se o convite expirou ou foi cancelado, criar um novo
      console.log(
        '🔄 [WorkspaceMemberService] Convite expirado/cancelado, criando novo...',
      );
    }

    console.log(
      '✅ [WorkspaceMemberService] Criando convite para novo usuário',
    );

    // Gerar token único para o convite
    const inviteToken = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 dias de validade

    // Criar o convite no banco de dados
    const invite = await this.prisma.workspaceInvite.create({
      data: {
        email,
        workspaceId,
        role,
        status: 'PENDING',
        token: inviteToken,
        expiresAt,
        message,
        invitedById: currentUserId || '',
      },
    });

    // Buscar informações do workspace e do usuário que convidou
    const workspaceInfo = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { name: true, slug: true },
    });

    const inviterInfo = await this.prisma.profile.findUnique({
      where: { id: currentUserId || '' },
      select: { name: true },
    });

    // Enviar email de convite
    const emailSent = await this.emailService.sendWorkspaceInvite({
      email,
      workspaceName: workspaceInfo?.name || 'Workspace',
      inviterName: inviterInfo?.name || 'Usuário',
      inviteUrl: inviteToken,
      role,
      message,
    });

    if (!emailSent) {
      // Se o email falhou, deletar o convite
      await this.prisma.workspaceInvite.delete({
        where: { id: invite.id },
      });
      throw new Error('Falha ao enviar email de convite');
    }

    console.log(
      '✅ [WorkspaceMemberService] Convite criado e email enviado com sucesso',
    );
    return {
      invite,
      type: 'new_user',
      message:
        'Convite enviado com sucesso. O usuário receberá um email para se cadastrar.',
    };
  }

  async resendInvite(inviteId: string, currentUserId: string) {
    console.log('🔄 [WorkspaceMemberService] Reenviando convite:', inviteId);
    console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);

    try {
      // Buscar o convite
      const invite = await this.prisma.workspaceInvite.findUnique({
        where: { id: inviteId },
        include: {
          workspace: {
            select: { name: true, slug: true },
          },
          invitedBy: {
            select: { name: true },
          },
        },
      });

      if (!invite) {
        console.log('❌ [WorkspaceMemberService] Convite não encontrado');
        throw new NotFoundException('Convite não encontrado');
      }

      // Verificar se o usuário atual tem permissão para reenviar
      const currentMember = await this.prisma.workspaceMember.findUnique({
        where: {
          profileId_workspaceId: {
            profileId: currentUserId,
            workspaceId: invite.workspaceId,
          },
        },
      });

      if (!currentMember || currentMember.role !== 'ADMIN') {
        console.log(
          '❌ [WorkspaceMemberService] Usuário sem permissão para reenviar convite',
        );
        throw new ForbiddenException(
          'Você não tem permissão para reenviar convites neste workspace',
        );
      }

      // Verificar se o convite ainda está pendente
      if (invite.status !== 'PENDING') {
        console.log(
          '❌ [WorkspaceMemberService] Convite não está mais pendente:',
          invite.status,
        );
        throw new BadRequestException('Este convite não está mais pendente');
      }

      // Verificar se o convite não expirou
      if (invite.expiresAt < new Date()) {
        console.log('❌ [WorkspaceMemberService] Convite expirado');
        throw new BadRequestException('Este convite expirou');
      }

      // Reenviar email
      const emailSent = await this.emailService.sendWorkspaceInvite({
        email: invite.email,
        workspaceName: invite.workspace.name,
        inviterName: invite.invitedBy.name,
        inviteUrl: invite.token,
        role: invite.role,
        message: invite.message || undefined,
      });

      if (!emailSent) {
        console.log('❌ [WorkspaceMemberService] Falha ao reenviar email');
        throw new Error('Falha ao reenviar email de convite');
      }

      // Atualizar timestamp do convite
      const updatedInvite = await this.prisma.workspaceInvite.update({
        where: { id: inviteId },
        data: {
          updatedAt: new Date(),
        },
      });

      console.log('✅ [WorkspaceMemberService] Convite reenviado com sucesso');
      return {
        invite: updatedInvite,
        message: 'Convite reenviado com sucesso.',
      };
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberService] Erro ao reenviar convite:',
        error,
      );
      throw error;
    }
  }

  async getPendingInvites(workspaceId: string, currentUserId: string) {
    console.log('📧 [WorkspaceMemberService] Buscando convites pendentes');
    console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
    console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);

    try {
      // Verificar se o usuário tem permissão para ver convites
      const currentMember = await this.prisma.workspaceMember.findUnique({
        where: {
          profileId_workspaceId: {
            profileId: currentUserId,
            workspaceId,
          },
        },
      });

      if (!currentMember || currentMember.role !== 'ADMIN') {
        console.log(
          '❌ [WorkspaceMemberService] Usuário sem permissão para ver convites',
        );
        throw new ForbiddenException(
          'Você não tem permissão para ver convites neste workspace',
        );
      }

      // Buscar convites pendentes
      const invites = await this.prisma.workspaceInvite.findMany({
        where: {
          workspaceId,
          status: 'PENDING',
          expiresAt: {
            gt: new Date(), // Apenas convites não expirados
          },
        },
        include: {
          invitedBy: {
            select: {
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      console.log(
        '✅ [WorkspaceMemberService] Convites pendentes encontrados:',
        invites.length,
      );
      return invites;
    } catch (error) {
      console.error(
        '❌ [WorkspaceMemberService] Erro ao buscar convites pendentes:',
        error,
      );
      throw error;
    }
  }
}
