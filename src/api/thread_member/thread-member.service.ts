import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ThreadMember } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateThreadMemberDto } from './dto/create-thread-member';
import { UpdateThreadMemberDto } from './dto/update-thread-member';

@Injectable()
export class ThreadMemberService {
  constructor(
    private readonly threadMemberRepository: GenericRepositoryMethod<ThreadMember>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) { }

  async create(
    createThreadMemberDto: CreateThreadMemberDto,
    currentUserId?: string,
  ): Promise<ThreadMember> {
    console.log('🚀 ThreadMemberService - Iniciando criação de thread member');
    console.log(
      '📋 ThreadMemberService - Dados recebidos:',
      createThreadMemberDto,
    );
    console.log('👤 ThreadMemberService - User ID:', currentUserId);

    // Verificar se o thread existe
    const threadExists = await this.prisma.thread.findUnique({
      where: { id: createThreadMemberDto.threadId },
      select: { id: true },
    });

    if (!threadExists) {
      console.log(
        '❌ ThreadMemberService - Thread não existe:',
        createThreadMemberDto.threadId,
      );
      throw new NotFoundException('Thread informado não existe');
    }

    // Verificar se já existe um member com mesmo entity + entityId + threadId
    const existingMember = await this.prisma.threadMember.findUnique({
      where: {
        threadId_entity_entityId: {
          threadId: createThreadMemberDto.threadId,
          entity: createThreadMemberDto.entity,
          entityId: createThreadMemberDto.entityId,
        },
      },
    });

    if (existingMember) {
      console.log('❌ ThreadMemberService - Member já existe para esta thread');
      throw new ConflictException(
        'Já existe um membro com esta entidade nesta thread',
      );
    }

    // Verificar se a entidade referenciada existe (baseado no tipo)
    await this.validateEntityExists(
      createThreadMemberDto.entity,
      createThreadMemberDto.entityId,
    );

    console.log(
      '✅ ThreadMemberService - Criando thread member no repositório',
    );

    const threadMemberData = {
      ...createThreadMemberDto,
      createdById: createThreadMemberDto.createdById || currentUserId,
    };

    console.log(
      '📦 ThreadMemberService - Dados para criação:',
      threadMemberData,
    );

    try {
      const result = await this.threadMemberRepository.create(threadMemberData);
      console.log(
        '✅ ThreadMemberService - Thread member criado com sucesso:',
        result.id,
      );
      return result;
    } catch (error) {
      console.error('❌ ThreadMemberService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'ThreadMember'>,
  ): Promise<ThreadMember[] | { data: ThreadMember[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.threadMemberRepository.findWithQuery(parsedQuery);
  }

  async findOne(id: string): Promise<ThreadMember> {
    const threadMember = await this.threadMemberRepository.findById(id);
    if (!threadMember) {
      throw new NotFoundException(`Thread member com ID ${id} não encontrado`);
    }
    return threadMember;
  }

  async findByThread(threadId: string): Promise<ThreadMember[]> {
    const threadMembers = await this.prisma.threadMember.findMany({
      where: { threadId },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        thread: {
          select: {
            id: true,
          },
        },
      },
    });
    return threadMembers;
  }

  async findByEntity(
    entity: string,
    entityId: string,
  ): Promise<Prisma.ThreadMemberGetPayload<{
    include: {
      createdBy: true;
      thread: true;
    };
  }>[]> {
    const threadMembers = await this.prisma.threadMember.findMany({
      where: {
        entity: entity as any,
        entityId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        thread: {
          select: {
            id: true,
          },
        },
      },
    });
    return threadMembers as Prisma.ThreadMemberGetPayload<{
      include: {
        createdBy: true;
        thread: true;
      };
    }>[]
  }

  async update(
    id: string,
    updateThreadMemberDto: UpdateThreadMemberDto,
  ): Promise<ThreadMember> {
    // Verificar se o thread member existe
    await this.findOne(id);

    // Se entity ou entityId foram alterados, verificar unicidade
    if (updateThreadMemberDto.entity || updateThreadMemberDto.entityId) {
      const currentMember = await this.prisma.threadMember.findUnique({
        where: { id },
        select: { threadId: true, entity: true, entityId: true },
      });

      if (!currentMember) {
        throw new NotFoundException(
          `Thread member com ID ${id} não encontrado`,
        );
      }

      const newEntity = updateThreadMemberDto.entity || currentMember.entity;
      const newEntityId =
        updateThreadMemberDto.entityId || currentMember.entityId;

      // Verificar se já existe outro member com os novos valores
      const existingMember = await this.prisma.threadMember.findUnique({
        where: {
          threadId_entity_entityId: {
            threadId: currentMember.threadId,
            entity: newEntity,
            entityId: newEntityId,
          },
        },
      });

      if (existingMember && existingMember.id !== id) {
        throw new ConflictException(
          'Já existe um membro com esta entidade nesta thread',
        );
      }

      // Verificar se a nova entidade existe
      if (updateThreadMemberDto.entity || updateThreadMemberDto.entityId) {
        await this.validateEntityExists(newEntity, newEntityId);
      }
    }

    return this.threadMemberRepository.update(id, updateThreadMemberDto);
  }

  async remove(id: string): Promise<ThreadMember> {
    // Verificar se o thread member existe
    await this.findOne(id);
    return this.threadMemberRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<ThreadMember> {
    // Verificar se o thread member existe
    await this.findOne(id);
    return this.threadMemberRepository.delete(id);
  }

  async count(query?: ModelQuery<'ThreadMember'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);

    console.log(query, 'ORIGINAL QUERY - COUNT - THREAD_MEMBER');
    console.log(parsedQuery, 'PARSED QUERY - COUNT - THREAD_MEMBER');
    return this.threadMemberRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.threadMemberRepository.exists(where);
  }

  /**
   * Método privado para validar se a entidade referenciada existe
   * Implementa o princípio de responsabilidade única (SRP)
   */
  private async validateEntityExists(
    entity: string,
    entityId: string,
  ): Promise<void> {
    let entityExists = false;

    switch (entity) {
      case 'USER':
        entityExists = !!(await this.prisma.profile.findUnique({
          where: { id: entityId },
          select: { id: true },
        }));
        break;
      case 'CONTACT':
        entityExists = !!(await this.prisma.contact.findUnique({
          where: { id: entityId },
          select: { id: true },
        }));
        break;
      case 'AGENT':
        entityExists = !!(await this.prisma.agent.findUnique({
          where: { id: entityId },
          select: { id: true },
        }));
        break;
      case 'credential':
        entityExists = !!(await this.prisma.credential.findUnique({
          where: { id: entityId },
          select: { id: true },
        }));
        break;
      default:
        throw new NotFoundException(
          `Tipo de entidade '${entity}' não é válido`,
        );
    }

    if (!entityExists) {
      throw new NotFoundException(
        `Entidade ${entity} com ID ${entityId} não encontrada`,
      );
    }
  }
}
