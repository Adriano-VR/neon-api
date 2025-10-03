import { Injectable, NotFoundException } from '@nestjs/common';
import { Credential, Prisma } from '@prisma/client';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { WuzapiAdminService } from '../app/whatsapp-web/wuzapi';
import { CreateCredentialDto } from './dto/create-credential';
import { UpdateCredentialDto } from './dto/update-credential';

export interface CredentialWithWorkspace extends Prisma.CredentialGetPayload<{ include: { workspace: true, agent: true } }> {
  settings: {
    id: string;
    token: string;
    number: string;
  }
}

@Injectable()
export class CredentialService {
  constructor(
    private readonly credentialRepository: GenericRepositoryMethod<Credential>,
    private readonly queryParserService: QueryParserService,
    private readonly wuzapiAdminService: WuzapiAdminService,
  ) { }

  async create(createDto: CreateCredentialDto): Promise<Credential> {
    const { selectedTools, agentId, mcpServerId, workspaceId, ...rest } =
      createDto;

    const data: Prisma.CredentialCreateInput = {
      ...rest,

      ...(selectedTools && {
        tools: [...selectedTools],
      }),

      ...(agentId && {
        agent: {
          connect: { id: agentId },
        },
      }),

      ...(mcpServerId && {
        mcpServer: {
          connect: { id: mcpServerId },
        },
      }),

      ...(workspaceId && {
        workspace: {
          connect: { id: workspaceId },
        },
      }),
    };

    try {
      const result = await this.credentialRepository.create(data);
      console.log(
        '✅ CredentialService - Credencial criada com sucesso:',
        result.id,
      );
      return result;
    } catch (error) {
      console.error('❌ CredentialService - Erro ao criar credencial:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Credential'>,
  ): Promise<Credential[] | { data: Credential[]; count: number }> {
    console.log('🔍 CredentialService - Query recebida:', query);
    const parsedQuery = this.queryParserService.parseQuery(query);
    console.log('🔍 CredentialService - Query parseada:', parsedQuery);
    const result = await this.credentialRepository.findWithQuery(parsedQuery);
    console.log('✅ CredentialService - Resultado:', result);
    return result;
  }

  async count(query: ModelQuery<'Credential'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.credentialRepository.count(parsedQuery);
  }

  async findOne(id: string): Promise<Credential> {
    const entity = await this.credentialRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Credential com ID ${id} não encontrada`);
    }
    return entity;
  }

  async findByUuid(uuid: string): Promise<Credential> {
    const entity = await this.credentialRepository.findOne({ id: uuid });
    if (!entity) {
      throw new NotFoundException(`Credential com UUID ${uuid} não encontrada`);
    }
    return entity;
  }

  async update(
    id: string,
    updateDto: UpdateCredentialDto,
    include?: any
  ): Promise<Credential> {
    console.log(
      '🔄 CredentialService - Iniciando atualização da credencial:',
      id,
    );
    console.log('📦 CredentialService - Dados de atualização:', updateDto);

    await this.findOne(id);
    console.log(
      '✅ CredentialService - Credencial encontrada, procedendo com atualização',
    );

    const parsedInclude = include ? this.queryParserService.parseQuery({ include }) : undefined;
    console.log('📦 CredentialService - Include parseado:', parsedInclude);
    const result = await this.credentialRepository.update(id, updateDto, parsedInclude?.include);
    console.log(
      '✅ CredentialService - Credencial atualizada com sucesso:',
      result,
    );

    return result;
  }

  async remove(id: string): Promise<void> {
    await this.credentialRepository.delete(id);
  }

  async hardDelete(id: string): Promise<Credential> {
    const res = await this.credentialRepository.hardDelete(id) as CredentialWithWorkspace;

    const wuzapiUserId = res.settings?.id;

    console.log("Credencial Deletada Permanentemente: ", res);

    if (wuzapiUserId) {
      const resWuzapi = await this.wuzapiAdminService.deleteUser("", wuzapiUserId);
      console.log("Usuário Wuzapi Deletado: ", resWuzapi);
    }



    return res;
  }

  async findByWuzapiToken(wuzapiToken: string): Promise<CredentialWithWorkspace | null> {
    const entity = await this.credentialRepository.findOne({
      settings: {
        path: ['token'],
        equals: wuzapiToken
      },
    }) as CredentialWithWorkspace | null;
    return entity;
  }
}
