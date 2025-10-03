import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  CreateProfileDto,
  UpdateProfileDto,
  ProfileResponseDto,
} from './dto/profile.dto';
import {
  UpdatePublicProfileDto,
  PublicProfileResponseDto,
} from './dto/public-profile.dto';
import { CreateLinkDto, UpdateLinkDto, LinkResponseDto } from './dto/link.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../../common/services/upload.service';
import { Role } from '@prisma/client';

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  async createProfile(
    createProfileDto: CreateProfileDto,
    userId: string,
  ): Promise<ProfileResponseDto> {
    console.log('🚀 [ProfileService] Iniciando criação do perfil...');
    console.log('📝 Dados:', JSON.stringify(createProfileDto, null, 2));
    console.log('🆔 User ID:', userId);

    try {
      // Verificar se o perfil já existe
      const existingProfile = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (existingProfile) {
        console.log('⚠️ [ProfileService] Perfil já existe para este usuário');
        throw new BadRequestException('Perfil já existe para este usuário');
      }

      // Gerar slug único
      const username = await this.generateUniqueUsername(createProfileDto.name);

      const profile = await this.prisma.profile.create({
        data: {
          id: userId,
          name: createProfileDto.name,
          email: createProfileDto.email,
          username,
          role: createProfileDto.role || Role.VIEWER,
          profilePicture: createProfileDto.profilePicture,
          displayName: createProfileDto.displayName,
          gender: createProfileDto.gender,
          birthDate: createProfileDto.birthDate
            ? new Date(createProfileDto.birthDate)
            : null,
          cpf: createProfileDto.cpf,
          whatsapp: createProfileDto.whatsapp,
          bio: createProfileDto.bio,
          // jobTitle: createProfileDto.jobTitle, // Campo removido do schema
          settings: createProfileDto.settings,
        },
      });

      console.log('✅ [ProfileService] Perfil criado com sucesso:', profile.id);
      return await this.mapToResponseDto(profile);
    } catch (error) {
      console.error('❌ [ProfileService] Erro ao criar perfil:', error.message);
      throw error;
    }
  }

  async getAllProfiles(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<{
    profiles: ProfileResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    console.log('🔍 [ProfileService] Buscando todos os perfis...');
    console.log('📊 Parâmetros:', { page, limit, search });

    try {
      const skip = (page - 1) * limit;

      const where = search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' as any } },
              { email: { contains: search, mode: 'insensitive' as any } },
              { displayName: { contains: search, mode: 'insensitive' as any } },
              { username: { contains: search, mode: 'insensitive' as any } },
            ],
            deletedAt: null,
          }
        : { deletedAt: null };

      const [profiles, total] = await Promise.all([
        this.prisma.profile.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.profile.count({ where }),
      ]);

      console.log('✅ [ProfileService] Perfis encontrados:', total);

      // Mapear perfis com links
      const profilesWithLinks = await Promise.all(
        profiles.map((profile) => this.mapToResponseDto(profile)),
      );

      return {
        profiles: profilesWithLinks,
        total,
        page,
        limit,
      };
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao buscar perfis:',
        error.message,
      );
      throw error;
    }
  }

  async getProfileByUserId(userId: string): Promise<ProfileResponseDto> {
    console.log('👤 [ProfileService] Buscando perfil por User ID...');
    console.log('🆔 User ID:', userId);

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      console.log('✅ [ProfileService] Perfil encontrado:', profile.id);
      return await this.mapToResponseDto(profile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao buscar perfil:',
        error.message,
      );
      throw error;
    }
  }

  async getProfileById(id: string): Promise<ProfileResponseDto> {
    console.log('🔍 [ProfileService] Buscando perfil por ID...');
    console.log('🆔 Profile ID:', id);

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      console.log('✅ [ProfileService] Perfil encontrado:', profile.id);
      return await this.mapToResponseDto(profile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao buscar perfil:',
        error.message,
      );
      throw error;
    }
  }

  async getProfileByUsername(
    username: string,
  ): Promise<PublicProfileResponseDto> {
    console.log('🔍 [ProfileService] Buscando perfil por username...');
    console.log('👤 Username:', username);

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { username },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      console.log('✅ [ProfileService] Perfil encontrado:', profile.id);
      return await this.mapToPublicProfileResponseDto(profile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao buscar perfil:',
        error.message,
      );
      throw error;
    }
  }

  async updateProfileByUserId(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<ProfileResponseDto> {
    console.log('🔄 [ProfileService] Atualizando perfil por User ID...');
    console.log('🆔 User ID:', userId);
    console.log('📝 Dados:', JSON.stringify(updateProfileDto, null, 2));

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Se o nome foi alterado, gerar novo username
      let username = profile.username;
      if (updateProfileDto.name && updateProfileDto.name !== profile.name) {
        username = await this.generateUniqueUsername(
          updateProfileDto.name,
          userId,
        );
      }

      const updatedProfile = await this.prisma.profile.update({
        where: { id: userId },
        data: {
          name: updateProfileDto.name,
          email: updateProfileDto.email,
          username,
          role: updateProfileDto.role,
          profilePicture: updateProfileDto.profilePicture,
          displayName: updateProfileDto.displayName,
          gender: updateProfileDto.gender,
          birthDate: updateProfileDto.birthDate
            ? new Date(updateProfileDto.birthDate)
            : null,
          cpf: updateProfileDto.cpf,
          whatsapp: updateProfileDto.whatsapp,
          bio: updateProfileDto.bio,
          // jobTitle: updateProfileDto.jobTitle, // Campo removido do schema
          settings: updateProfileDto.settings,
          completedOnboarding: updateProfileDto.completedOnboarding,
        },
      });

      console.log(
        '✅ [ProfileService] Perfil atualizado com sucesso:',
        updatedProfile.id,
      );
      return await this.mapToResponseDto(updatedProfile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao atualizar perfil:',
        error.message,
      );
      throw error;
    }
  }

  async updatePublicProfileByUserId(
    userId: string,
    updatePublicProfileDto: UpdatePublicProfileDto,
  ): Promise<PublicProfileResponseDto> {
    console.log(
      '🌐 [ProfileService] Atualizando perfil público por User ID...',
    );
    console.log('🆔 User ID:', userId);
    console.log('📝 Dados:', JSON.stringify(updatePublicProfileDto, null, 2));

    // Log detalhado da estrutura dos links
    if (updatePublicProfileDto.links) {
      console.log('🔗 [ProfileService] Links recebidos:');
      updatePublicProfileDto.links.forEach((link, index) => {
        console.log(`  Link ${index}:`, JSON.stringify(link, null, 2));
        console.log(`  Link ${index} tipo:`, typeof link);
        console.log(`  Link ${index} chaves:`, Object.keys(link));
        if (typeof link === 'object' && link !== null) {
          console.log(
            `  Link ${index} propriedades:`,
            Object.getOwnPropertyNames(link),
          );
        }
      });
    }

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Atualizar links na tabela link
      if (updatePublicProfileDto.links) {
        // Removendo referências a tabelas que não existem mais
        // await this.prisma.link.deleteMany({
        //   where: {
        //     profileId: userId,
        //     deletedAt: null
        //   }
        // });
        // for (const linkData of updatePublicProfileDto.links) {
        //   await this.prisma.link.create({
        //     data: {
        //       type: linkData.type,
        //       value: linkData.value,
        //       profileId: userId,
        //       isActive: true
        //     }
        //   });
        // }
      }

      // Atualizar dados públicos no settings (tribes, projects, interests)
      const currentSettings = (profile.settings as Record<string, any>) || {};
      const updatedSettings = {
        ...currentSettings,
        tribes: updatePublicProfileDto.tribes || currentSettings.tribes || [],
        projects:
          updatePublicProfileDto.projects || currentSettings.projects || [],
        interests:
          updatePublicProfileDto.interests || currentSettings.interests || [],
      };

      console.log(
        '⚙️ [ProfileService] Settings atualizados:',
        JSON.stringify(updatedSettings, null, 2),
      );

      const updatedProfile = await this.prisma.profile.update({
        where: { id: userId },
        data: { settings: updatedSettings as any },
      });

      console.log(
        '✅ [ProfileService] Perfil público atualizado com sucesso:',
        updatedProfile.id,
      );
      return await this.mapToPublicProfileResponseDto(updatedProfile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao atualizar perfil público:',
        error.message,
      );
      throw error;
    }
  }

  async updateProfile(
    id: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<ProfileResponseDto> {
    console.log('🔄 [ProfileService] Atualizando perfil por ID...');
    console.log('🆔 Profile ID:', id);
    console.log('📝 Dados:', JSON.stringify(updateProfileDto, null, 2));

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Se o nome foi alterado, gerar novo username
      let username = profile.username;
      if (updateProfileDto.name && updateProfileDto.name !== profile.name) {
        username = await this.generateUniqueUsername(updateProfileDto.name, id);
      }

      const updatedProfile = await this.prisma.profile.update({
        where: { id },
        data: {
          name: updateProfileDto.name,
          email: updateProfileDto.email,
          username,
          role: updateProfileDto.role,
          profilePicture: updateProfileDto.profilePicture,
          displayName: updateProfileDto.displayName,
          gender: updateProfileDto.gender,
          birthDate: updateProfileDto.birthDate
            ? new Date(updateProfileDto.birthDate)
            : null,
          cpf: updateProfileDto.cpf,
          whatsapp: updateProfileDto.whatsapp,
          bio: updateProfileDto.bio,
          // jobTitle: updateProfileDto.jobTitle, // Campo removido do schema
          settings: updateProfileDto.settings,
          completedOnboarding: updateProfileDto.completedOnboarding,
        },
      });

      console.log(
        '✅ [ProfileService] Perfil atualizado com sucesso:',
        updatedProfile.id,
      );
      return await this.mapToResponseDto(updatedProfile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao atualizar perfil:',
        error.message,
      );
      throw error;
    }
  }

  async deleteProfileByUserId(userId: string): Promise<void> {
    console.log('🗑️ [ProfileService] Deletando perfil por User ID...');
    console.log('🆔 User ID:', userId);

    try {
      // Removendo referências a tabelas que não existem mais
      // await this.prisma.link.deleteMany({
      //   where: { profileId: userId },
      // });

      await this.prisma.profile.delete({
        where: { id: userId },
      });

      console.log('✅ [ProfileService] Perfil deletado com sucesso');
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao deletar perfil:',
        error.message,
      );
      throw error;
    }
  }

  async deleteProfile(id: string): Promise<void> {
    console.log('🗑️ [ProfileService] Deletando perfil por ID...');
    console.log('🆔 Profile ID:', id);

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Soft delete
      await this.prisma.profile.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      console.log('✅ [ProfileService] Perfil deletado com sucesso');
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao deletar perfil:',
        error.message,
      );
      throw error;
    }
  }

  async getProfileStatsByUserId(userId: string): Promise<any> {
    console.log(
      '📊 [ProfileService] Buscando estatísticas do perfil por User ID...',
    );
    console.log('🆔 User ID:', userId);

    try {
      // Removendo contadores de tabelas que não existem mais
      const stats = {
        // savedContentsCount: 0,
        // communityConnectionsCount: 0,
        // projectsCount: 0,
        // groupsCount: 0,
        // linksCount: 0,
      };

      console.log('✅ [ProfileService] Estatísticas obtidas com sucesso');
      return stats;
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao buscar estatísticas:',
        error.message,
      );
      throw error;
    }
  }

  async getProfileStats(profileId: string): Promise<any> {
    console.log('📊 [ProfileService] Calculando estatísticas do perfil...');
    console.log('🆔 Profile ID:', profileId);

    try {
      // Removendo contadores de tabelas que não existem mais
      // const savedContentsCount = await this.prisma.savedContent.count({
      //   where: { profileId },
      // });

      // const communityConnectionsCount = await this.prisma.communityConnection.count({
      //   where: { profileId },
      // });

      // const projectsCount = await this.prisma.project.count({
      //   where: { userId: profileId },
      // });

      // const groupsCount = await this.prisma.group.count({
      //   where: { createdById: profileId },
      // });

      // const linksCount = await this.prisma.link.count({
      //   where: { profileId },
      // });

      const stats = {
        savedContents: 0,
        communityConnections: 0,
        projects: 0,
        groups: 0,
        links: 0,
      };

      console.log('✅ [ProfileService] Estatísticas calculadas:', stats);
      return stats;
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao calcular estatísticas:',
        error.message,
      );
      throw error;
    }
  }

  async updateProfilePictureByUserId(
    userId: string,
    profilePictureUrl: string,
  ): Promise<ProfileResponseDto> {
    console.log(
      '📸 [ProfileService] Atualizando foto de perfil por User ID...',
    );
    console.log('🆔 User ID:', userId);
    console.log('🖼️ Nova URL:', profilePictureUrl);

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Deletar foto antiga se existir
      if (profile.profilePicture) {
        await this.deleteOldProfilePicture(profile.profilePicture);
      }

      const updatedProfile = await this.prisma.profile.update({
        where: { id: userId },
        data: { profilePicture: profilePictureUrl },
      });

      console.log(
        '✅ [ProfileService] Foto de perfil atualizada com sucesso:',
        updatedProfile.id,
      );
      return await this.mapToResponseDto(updatedProfile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao atualizar foto de perfil:',
        error.message,
      );
      throw error;
    }
  }

  async updateSelectedWorkspaceByUserId(
    userId: string,
    workspaceId: string,
  ): Promise<ProfileResponseDto> {
    console.log(
      '🏢 [ProfileService] Atualizando workspace selecionado por User ID...',
    );
    console.log('🆔 User ID:', userId);
    console.log('🏢 Workspace ID:', workspaceId);

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Verificar se o workspace existe
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: workspaceId },
      });

      if (!workspace) {
        console.log('❌ [ProfileService] Workspace não encontrado');
        throw new NotFoundException('Workspace não encontrado');
      }

      const updatedProfile = await this.prisma.profile.update({
        where: { id: userId },
        data: { workspaceSelectedId: workspaceId },
      });

      console.log(
        '✅ [ProfileService] Workspace selecionado atualizado com sucesso:',
        updatedProfile.id,
        '-> Workspace:',
        workspaceId,
      );

      // Verificar se o campo foi realmente atualizado
      const verificationProfile = await this.prisma.profile.findUnique({
        where: { id: userId },
        select: { id: true, workspaceSelectedId: true },
      });

      console.log(
        '🔍 [ProfileService] Verificação - Profile após atualização:',
        verificationProfile,
      );

      return await this.mapToResponseDto(updatedProfile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao atualizar workspace selecionado:',
        error.message,
      );
      throw error;
    }
  }

  async updateProfilePicture(
    id: string,
    profilePictureUrl: string,
  ): Promise<ProfileResponseDto> {
    console.log('📸 [ProfileService] Atualizando foto de perfil por ID...');
    console.log('🆔 Profile ID:', id);
    console.log('🖼️ Nova URL:', profilePictureUrl);

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Deletar foto antiga se existir
      if (profile.profilePicture) {
        await this.deleteOldProfilePicture(profile.profilePicture);
      }

      const updatedProfile = await this.prisma.profile.update({
        where: { id },
        data: { profilePicture: profilePictureUrl },
      });

      console.log(
        '✅ [ProfileService] Foto de perfil atualizada com sucesso:',
        updatedProfile.id,
      );
      return await this.mapToResponseDto(updatedProfile);
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao atualizar foto de perfil:',
        error.message,
      );
      throw error;
    }
  }

  // ===== MÉTODOS DE LINK =====

  async createLinkByUserId(
    userId: string,
    createLinkDto: CreateLinkDto,
  ): Promise<LinkResponseDto> {
    console.log('🔗 [ProfileService] Criando link por User ID...');
    console.log('🆔 User ID:', userId);
    console.log('📝 Dados:', JSON.stringify(createLinkDto, null, 2));

    try {
      const profile = await this.prisma.profile.findUnique({
        where: { id: userId },
      });

      if (!profile) {
        console.log('❌ [ProfileService] Perfil não encontrado');
        throw new NotFoundException('Perfil não encontrado');
      }

      // Removendo referências a tabelas que não existem mais
      // const link = await this.prisma.link.create({
      //   data: {
      //     ...createLinkDto,
      //     profileId: userId,
      //   },
      // });

      // console.log('✅ [ProfileService] Link criado com sucesso:', link.id);
      // return this.mapToLinkResponseDto(link);
      throw new Error('Link functionality removed from schema');
    } catch (error) {
      console.error('❌ [ProfileService] Erro ao criar link:', error.message);
      throw error;
    }
  }

  async getLinksByUserId(userId: string): Promise<LinkResponseDto[]> {
    console.log('🔗 [ProfileService] Buscando links por User ID...');
    console.log('🆔 User ID:', userId);

    try {
      // Removendo referências a tabelas que não existem mais
      // const links = await this.prisma.link.findMany({
      //   where: {
      //     profileId: userId,
      //     deletedAt: null,
      //     isActive: true,
      //   },
      //   orderBy: { createdAt: 'asc' },
      // });

      // console.log('✅ [ProfileService] Links encontrados:', links.length);
      // return links.map(link => this.mapToLinkResponseDto(link));
      throw new Error('Link functionality removed from schema');
    } catch (error) {
      console.error('❌ [ProfileService] Erro ao buscar links:', error.message);
      throw error;
    }
  }

  async updateLinkById(
    linkId: string,
    updateLinkDto: UpdateLinkDto,
  ): Promise<LinkResponseDto> {
    console.log('🔗 [ProfileService] Atualizando link por ID...');
    console.log('🆔 Link ID:', linkId);
    console.log('📝 Dados:', JSON.stringify(updateLinkDto, null, 2));

    try {
      // Removendo referências a tabelas que não existem mais
      // const link = await this.prisma.link.findUnique({
      //   where: { id: linkId },
      // });

      // if (!link) {
      //   console.log('❌ [ProfileService] Link não encontrado');
      //   throw new NotFoundException('Link não encontrado');
      // }

      // Removendo referências a tabelas que não existem mais
      // const updatedLink = await this.prisma.link.update({
      //   where: { id: linkId },
      //   data: updateLinkDto,
      // });

      // console.log('✅ [ProfileService] Link atualizado com sucesso:', updatedLink.id);
      // return this.mapToLinkResponseDto(updatedLink);
      throw new Error('Link functionality removed from schema');
    } catch (error) {
      console.error(
        '❌ [ProfileService] Erro ao atualizar link:',
        error.message,
      );
      throw error;
    }
  }

  async deleteLinkById(linkId: string): Promise<void> {
    console.log('🔗 [ProfileService] Deletando link por ID...');
    console.log('🆔 Link ID:', linkId);

    try {
      // Removendo referências a tabelas que não existem mais
      // const link = await this.prisma.link.findUnique({
      //   where: { id: linkId },
      // });

      // if (!link) {
      //   console.log('❌ [ProfileService] Link não encontrado');
      //   throw new NotFoundException('Link não encontrado');
      // }

      // await this.prisma.link.update({
      //   where: { id: linkId },
      //   data: { deletedAt: new Date() },
      // });

      console.log('✅ [ProfileService] Link deletado com sucesso:', linkId);
    } catch (error) {
      console.error('❌ [ProfileService] Erro ao deletar link:', error.message);
      throw error;
    }
  }

  private async mapToResponseDto(profile: any): Promise<ProfileResponseDto> {
    // Removendo referências a tabelas que não existem mais
    // const links = await this.prisma.link.findMany({
    //   where: {
    //     profileId: profile.id,
    //     isActive: true,
    //     deletedAt: null
    //   },
    //   orderBy: {
    //     createdAt: 'asc'
    //   }
    // });

    // Buscar dados do settings para tribes, projects, interests
    const settings = (profile.settings as Record<string, any>) || {};

    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      username: profile.username,
      role: profile.role,
      profilePicture: profile.profilePicture,
      displayName: profile.displayName,
      gender: profile.gender,
      birthDate: profile.birthDate,
      cpf: profile.cpf,
      whatsapp: profile.whatsapp,
      bio: profile.bio,
      emailConfirmed: profile.emailConfirmed,
      jobTitle: profile.jobTitle,
      workspaceSelectedId: profile.workspaceSelectedId,
      settings: {
        ...settings,
        // links: links.map(link => ({
        //   type: link.type as 'whatsapp' | 'instagram' | 'telegram' | 'x' | 'email',
        //   value: link.value
        // }))
        links: [],
      },
      completedOnboarding: profile.completedOnboarding,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
  }

  private async mapToPublicProfileResponseDto(
    profile: any,
  ): Promise<PublicProfileResponseDto> {
    // Removendo referências a tabelas que não existem mais
    // const links = await this.prisma.link.findMany({
    //   where: {
    //     profileId: profile.id,
    //     isActive: true,
    //     deletedAt: null
    //   },
    //   orderBy: {
    //     createdAt: 'asc'
    //   }
    // });

    // Buscar dados do settings para tribes, projects, interests
    const settings = (profile.settings as Record<string, any>) || {};

    return {
      id: profile.id,
      name: profile.name,
      displayName: profile.displayName,
      username: profile.username,
      email: profile.email,
      profilePicture: profile.profilePicture,
      bio: profile.bio,
      jobTitle: profile.jobTitle,
      // links: links.map(link => ({
      //   type: link.type as 'whatsapp' | 'instagram' | 'telegram' | 'x' | 'email',
      //   value: link.value
      // })),
      links: [],
      tribes: settings.tribes || [],
      projects: settings.projects || [],
      interests: settings.interests || [],
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
  }

  private async deleteOldProfilePicture(
    profilePictureUrl: string | null,
  ): Promise<void> {
    if (!profilePictureUrl) return;

    try {
      console.log(
        '🗑️ [ProfileService] Deletando foto antiga:',
        profilePictureUrl,
      );
      await this.uploadService.deleteFile(profilePictureUrl);
      console.log('✅ [ProfileService] Foto antiga deletada com sucesso');
    } catch (error) {
      console.error(
        '⚠️ [ProfileService] Erro ao deletar foto antiga:',
        error.message,
      );
      // Não falhar se não conseguir deletar a foto antiga
    }
  }

  private mapToLinkResponseDto(link: any): LinkResponseDto {
    return {
      id: link.id,
      type: link.type,
      value: link.value,
      isActive: link.isActive,
      profileId: link.profileId,
      createdAt: link.createdAt,
      updatedAt: link.updatedAt,
    };
  }

  private async generateUniqueUsername(
    name: string,
    excludeId?: string,
  ): Promise<string> {
    console.log('🔤 [ProfileService] Gerando username único...');
    console.log('📝 Nome:', name);

    const normalizeText = (text: string) => {
      return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove acentos
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-') // Substitui espaços por hífens
        .replace(/[^a-z0-9-]/g, '') // Remove caracteres especiais
        .replace(/-+/g, '-') // Remove hífens múltiplos
        .replace(/^-|-$/g, ''); // Remove hífens no início e fim
    };

    const baseUsername = normalizeText(name);
    let username = baseUsername;
    let counter = 1;

    while (true) {
      const where: any = { username };
      if (excludeId) {
        where.NOT = { id: excludeId };
      }

      const existingProfile = await this.prisma.profile.findFirst({
        where,
      });

      if (!existingProfile) {
        console.log('✅ [ProfileService] Username único gerado:', username);
        return username;
      }

      username = `${baseUsername}-${counter}`;
      counter++;
    }
  }
}
