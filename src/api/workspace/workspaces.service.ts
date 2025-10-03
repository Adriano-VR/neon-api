import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Workspace } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateWorkspaceDto } from './dto/create-workspace';
import { UpdateWorkspaceDto } from './dto/update-workspace';

@Injectable()
export class WorkspacesService {
  constructor(
    private readonly workspaceRepository: GenericRepositoryMethod<Workspace>,
    private readonly queryParserService: QueryParserService,
  ) {}

  async create(
    createWorkspaceDto: CreateWorkspaceDto,
    profileId?: string,
  ): Promise<Workspace> {
    console.log('🚀 WorkspacesService.create - Iniciando criação de workspace');
    console.log(
      '📋 Dados recebidos:',
      JSON.stringify(createWorkspaceDto, null, 2),
    );

    try {
      // Gerar slug
      console.log('🔧 Gerando slug para o nome:', createWorkspaceDto.name);
      const slug = this.workspaceRepository.makeSlug(createWorkspaceDto.name);
      console.log('✅ Slug gerado:', slug);

      // Verificar se já existe workspace com este slug
      console.log('🔍 Verificando se já existe workspace com slug:', slug);
      const existing = await this.workspaceRepository.findBySlug(slug);
      if (existing) {
        console.log('❌ Workspace já existe com slug:', slug);
        throw new ConflictException('Já existe um workspace com este nome');
      }
      console.log('✅ Slug disponível, continuando...');

      // Separar owner_id dos dados do workspace
      const { owner_id, ...workspaceDataWithoutOwner } = createWorkspaceDto;

      // Preparar dados para criação (sem owner_id)
      const workspaceData: any = {
        ...workspaceDataWithoutOwner,
        slug,
        createdById: profileId || owner_id, // Usar profileId se fornecido, senão owner_id
      };

      // Sempre criar o WorkspaceMember separadamente após a criação do workspace
      // para garantir que a relação seja criada corretamente
      const memberProfileId = profileId || owner_id;
      if (memberProfileId) {
        console.log('👥 Preparando para criar relação de membro...');
        console.log('📋 Dados do membro:', {
          profileId: memberProfileId,
          role: 'ADMIN',
          status: 'ACTIVE',
        });
      }

      console.log(
        '📦 Dados preparados para criação:',
        JSON.stringify(workspaceData, null, 2),
      );

      // Criar o workspace
      console.log('🏗️ Criando workspace no banco de dados...');
      const workspace = await this.workspaceRepository.create(workspaceData);
      console.log(
        '✅ Workspace criado com sucesso:',
        JSON.stringify(workspace, null, 2),
      );

      // Sempre criar a relação de membro separadamente após a criação do workspace
      if (memberProfileId) {
        console.log('👥 Criando relação de membro separadamente...');
        console.log('📋 Criando WorkspaceMember com dados:', {
          profileId: memberProfileId,
          workspaceId: workspace.id,
          role: 'ADMIN',
          status: 'ACTIVE',
        });

        await (this.workspaceRepository as any).prisma.workspaceMember.create({
          data: {
            profileId: memberProfileId,
            workspaceId: workspace.id,
            role: 'ADMIN',
            status: 'ACTIVE',
          },
        });
        console.log('✅ Relação de membro criada com sucesso');
      }

      console.log('🎉 Workspace criado completamente com sucesso!');
      return workspace;
    } catch (error) {
      console.error('❌ Erro na criação do workspace:', error);
      console.error('📋 Stack trace:', error.stack);
      console.error(
        '📋 Dados que causaram o erro:',
        JSON.stringify(createWorkspaceDto, null, 2),
      );

      // Re-throw o erro para manter o comportamento original
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Workspace'>,
  ): Promise<Workspace[] | { data: Workspace[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.workspaceRepository.findWithQuery(parsedQuery);
  }

  async findOne(id: string): Promise<Workspace> {
    const entity = await this.workspaceRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Workspace com ID ${id} não encontrado`);
    }
    return entity;
  }

  async findBySlug(slug: string): Promise<Workspace> {
    const entity = await this.workspaceRepository.findBySlug(slug);
    if (!entity) {
      throw new NotFoundException(`Workspace com slug ${slug} não encontrado`);
    }
    return entity;
  }

  async update(
    id: string,
    updateDto: UpdateWorkspaceDto,
    profileId?: string,
  ): Promise<Workspace> {
    console.log(
      '🚀 WorkspacesService.update - Iniciando atualização de workspace',
    );
    console.log('📋 Dados recebidos:', JSON.stringify(updateDto, null, 2));

    try {
      // Verificar se o workspace existe
      console.log('🔍 Verificando se workspace existe:', id);
      const existingWorkspace = await this.findOne(id);
      console.log('✅ Workspace encontrado:', existingWorkspace.id);

      // Verificar se o usuário tem permissão para atualizar
      if (profileId) {
        console.log('🔐 Verificando permissões do usuário:', profileId);
        const isMember = await this.workspaceRepository.exists({
          id: id,
          members: {
            some: {
              profileId: profileId,
              role: {
                in: ['ADMIN', 'EDITOR'],
              },
            },
          },
        });

        if (!isMember) {
          console.log('❌ Usuário não tem permissão para atualizar workspace');
          throw new ConflictException(
            'Você não tem permissão para atualizar este workspace',
          );
        }
        console.log('✅ Usuário tem permissão para atualizar');
      }

      // Preparar dados para atualização
      const updateData: any = { ...updateDto };

      // Se o nome foi alterado, gerar novo slug
      if (updateDto.name && updateDto.name !== existingWorkspace.name) {
        console.log('🔧 Gerando novo slug para o nome:', updateDto.name);
        const newSlug = this.workspaceRepository.makeSlug(updateDto.name);
        console.log('✅ Novo slug gerado:', newSlug);

        // Verificar se já existe workspace com este slug
        console.log('🔍 Verificando se já existe workspace com slug:', newSlug);
        const existing = await this.workspaceRepository.findBySlug(newSlug);
        if (existing && existing.id !== id) {
          console.log('❌ Workspace já existe com slug:', newSlug);
          throw new ConflictException('Já existe um workspace com este nome');
        }
        console.log('✅ Slug disponível, continuando...');

        updateData.slug = newSlug;
      }

      console.log(
        '📦 Dados preparados para atualização:',
        JSON.stringify(updateData, null, 2),
      );

      // Atualizar o workspace
      console.log('🏗️ Atualizando workspace no banco de dados...');
      const updatedWorkspace = await this.workspaceRepository.update(
        id,
        updateData,
      );
      console.log(
        '✅ Workspace atualizado com sucesso:',
        JSON.stringify(updatedWorkspace, null, 2),
      );

      console.log('🎉 Workspace atualizado completamente com sucesso!');
      return updatedWorkspace;
    } catch (error) {
      console.error('❌ Erro na atualização do workspace:', error);
      console.error('📋 Stack trace:', error.stack);
      console.error(
        '📋 Dados que causaram o erro:',
        JSON.stringify(updateDto, null, 2),
      );

      // Re-throw o erro para manter o comportamento original
      throw error;
    }
  }

  async remove(id: string): Promise<Workspace> {
    await this.findOne(id);
    return this.workspaceRepository.delete(id);
  }

  async hardDelete(id: string): Promise<Workspace> {
    await this.findOne(id);
    return this.workspaceRepository.hardDelete(id);
  }

  async count(query?: ModelQuery<'Workspace'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.workspaceRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.workspaceRepository.exists(where);
  }

  async setDefault(id: string, profileId: string): Promise<Workspace> {
    console.log(
      '⭐ WorkspacesService.setDefault - Iniciando definição de workspace como padrão',
    );
    console.log('📋 ID do workspace:', id);
    console.log('👤 ID do usuário:', profileId);

    try {
      // Verificar se o workspace existe
      const workspace = await this.findOne(id);
      console.log('✅ Workspace encontrado:', workspace.name);

      // Verificar se o usuário é membro do workspace OU é o criador
      const isMember = await (
        this.workspaceRepository as any
      ).prisma.workspaceMember.findFirst({
        where: {
          workspaceId: id,
          profileId: profileId,
          status: 'ACTIVE',
        },
      });

      const isCreator = workspace.createdById === profileId;

      if (!isMember && !isCreator) {
        console.log('❌ Usuário não é membro nem criador do workspace');
        console.log('👤 ID do usuário:', profileId);
        console.log('👑 ID do criador:', workspace.createdById);
        throw new ForbiddenException(
          'Você não tem permissão para modificar este workspace',
        );
      }

      console.log(
        '✅ Usuário tem permissão (membro ou criador), continuando...',
      );

      // Primeiro, remover o status de padrão de todos os workspaces do usuário
      console.log(
        '🔄 Removendo status de padrão de todos os workspaces do usuário...',
      );
      await (this.workspaceRepository as any).prisma.workspace.updateMany({
        where: {
          members: {
            some: {
              profileId: profileId,
              status: 'ACTIVE',
            },
          },
        },
        data: {
          is_default: false,
        },
      });

      // Depois, definir o workspace selecionado como padrão
      console.log('⭐ Definindo workspace como padrão...');
      const updatedWorkspace = await (
        this.workspaceRepository as any
      ).prisma.workspace.update({
        where: { id },
        data: { is_default: true },
        include: {
          members: true,
          _count: {
            select: {
              flows: true,
              agents: true,
              projects: true,
              credentials: true,
              contacts: true,
              posts: true,
              api_keys: true,
              squads: true,
              tags: true,
            },
          },
        },
      });

      console.log(
        '✅ Workspace definido como padrão com sucesso:',
        updatedWorkspace.name,
      );
      return updatedWorkspace;
    } catch (error) {
      console.error('❌ Erro ao definir workspace como padrão:', error);
      throw error;
    }
  }
}
