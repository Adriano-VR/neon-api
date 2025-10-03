import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Storage } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateStorageDto } from './dto/create-storage';
import { UpdateStorageType } from './dto/update-storage';

@Injectable()
export class StorageService {
  constructor(
    private readonly storageRepository: GenericRepositoryMethod<Storage>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  async create(
    createStorageDto: CreateStorageDto,
    currentUserId: string,
  ): Promise<Storage> {
    console.log('🚀 StorageService - Iniciando criação de Storage');
    console.log('📋 StorageService - Dados recebidos:', createStorageDto);
    console.log('👤 StorageService - User ID:', currentUserId);

    // Verificar se já existe um Storage com o mesmo nome no workspace
    let targetWorkspaceId = createStorageDto.workspaceId;
    console.log('🏢 StorageService - WorkspaceId recebido:', targetWorkspaceId);

    // Se não foi fornecido workspaceId, usar o workspace selecionado do usuário
    if (!targetWorkspaceId) {
      console.log(
        '🔍 StorageService - Buscando workspace selecionado do usuário',
      );
      const user = await this.prisma.profile.findUnique({
        where: { id: currentUserId },
        select: { workspaceSelectedId: true },
      });
      console.log('👤 StorageService - Dados do usuário:', user);

      if (!user?.workspaceSelectedId) {
        console.log(
          '❌ StorageService - Usuário não tem workspace selecionado',
        );
        throw new NotFoundException('Usuário não tem workspace selecionado');
      }

      targetWorkspaceId = user.workspaceSelectedId;
      console.log(
        '✅ StorageService - Usando workspace selecionado:',
        targetWorkspaceId,
      );
    }

    // Verificar se o workspace existe
    console.log(
      '🔍 StorageService - Validando se workspace existe:',
      targetWorkspaceId,
    );
    const workspaceExists = await this.prisma.workspace.findUnique({
      where: { id: targetWorkspaceId },
    });
    console.log('🏢 StorageService - Workspace encontrado:', workspaceExists);

    if (!workspaceExists) {
      console.log(
        '❌ StorageService - Workspace não existe:',
        targetWorkspaceId,
      );
      throw new NotFoundException('Workspace não encontrado');
    }

    // Verificar se o usuário é membro do workspace
    console.log(
      '🔍 StorageService - Validando se usuário é membro do workspace',
    );
    const membership = await this.prisma.workspaceMember.findFirst({
      where: {
        workspaceId: targetWorkspaceId,
        profileId: currentUserId,
      },
    });
    console.log('👥 StorageService - Membership encontrado:', membership);

    if (!membership) {
      console.log('❌ StorageService - Usuário não é membro do workspace');
      throw new NotFoundException('Usuário não pertence ao workspace');
    }

    // Verificar se já existe um Storage com o mesmo nome no workspace
    const existingStorage = await this.prisma.storage.findFirst({
      where: {
        name: createStorageDto.name,
        workspaceId: targetWorkspaceId,
      },
    });

    if (existingStorage) {
      console.log(
        '❌ StorageService - Storage com nome já existe:',
        createStorageDto.name,
      );
      throw new ConflictException(
        'Já existe um Storage com este nome neste workspace',
      );
    }

    console.log('✅ StorageService - Criando Storage no repositório');

    const storageData = {
      name: createStorageDto.name,
      description: createStorageDto.description,
      size: createStorageDto.size || 0,
      workspaceId: targetWorkspaceId,
    };

    console.log('📦 StorageService - Dados para criação:', storageData);

    try {
      let result: Storage;

      if (createStorageDto.agentId) {
        console.log(
          '🔗 StorageService - Conectando ao agente:',
          createStorageDto.agentId,
        );

        // Verificar se o agente existe e pertence ao workspace
        const agent = await this.prisma.agent.findFirst({
          where: {
            id: createStorageDto.agentId,
            workspaceId: targetWorkspaceId,
          },
        });

        if (!agent) {
          throw new NotFoundException(
            'Agente não encontrado ou não pertence ao workspace',
          );
        }

        // Criar Storage usando Prisma diretamente para incluir a conexão
        result = await this.prisma.storage.create({
          data: {
            ...storageData,
            workspaceId: targetWorkspaceId,
            agents: {
              connect: { id: createStorageDto.agentId },
            },
          },
        });
      } else {
        result = await this.storageRepository.create(storageData);
      }

      console.log('✅ StorageService - Storage criado com sucesso:', result.id);
      return result;
    } catch (error) {
      console.error('❌ StorageService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Storage'>,
  ): Promise<Storage[] | { data: Storage[]; count: number }> {
    console.log('🔍 StorageService - Buscando storages com query:', query);
    const parsedQuery = this.queryParserService.parseQuery(query);
    console.log('🔍 StorageService - Query parseada:', parsedQuery);
    const result = await this.storageRepository.findWithQuery(parsedQuery);
    console.log(
      '✅ StorageService - Storages encontrados:',
      Array.isArray(result) ? result.length : result.data.length,
    );
    return result;
  }

  async findOne(id: string): Promise<Storage> {
    const storage = await this.storageRepository.findById(id);
    if (!storage) {
      throw new NotFoundException(`Storage com ID ${id} não encontrado`);
    }
    return storage;
  }

  async update(
    id: string,
    updateStorageDto: UpdateStorageType,
  ): Promise<Storage> {
    // Verificar se o Storage existe
    const existingStorage = await this.findOne(id);

    // Se o nome foi alterado, verificar se não existe outro com o mesmo nome no workspace
    if (
      updateStorageDto.name &&
      updateStorageDto.name !== existingStorage.name
    ) {
      const duplicateStorage = await this.prisma.storage.findFirst({
        where: {
          name: updateStorageDto.name,
          workspaceId: existingStorage.workspaceId,
        },
      });

      if (duplicateStorage) {
        throw new ConflictException(
          'Já existe um Storage com este nome neste workspace',
        );
      }
    }

    return this.storageRepository.update(id, updateStorageDto);
  }

  async remove(id: string): Promise<Storage> {
    // Verificar se o Storage existe
    await this.findOne(id);
    return this.storageRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<Storage> {
    // Verificar se o Storage existe
    await this.findOne(id);
    return this.storageRepository.delete(id);
  }

  async count(query?: ModelQuery<'Storage'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.storageRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.storageRepository.exists(where);
  }
}
