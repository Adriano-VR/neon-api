import { Injectable, NotFoundException } from '@nestjs/common';
import { Thread } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateThreadDto } from './dto/create-thread';
import { UpdateThreadDto } from './dto/update-thread';

@Injectable()
export class ThreadService {
  constructor(
    private readonly threadRepository: GenericRepositoryMethod<Thread>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) { }

  async create(createThreadDto: CreateThreadDto): Promise<Thread> {
    console.log('🚀 ThreadService - Iniciando criação de thread');
    console.log('📋 ThreadService - Dados recebidos:', createThreadDto);

    // Verificar se a projectStage existe (se fornecida)
    if (createThreadDto.projectStageId) {
      const projectStageExists = await this.prisma.projectStage.findUnique({
        where: { id: createThreadDto.projectStageId },
        select: { id: true },
      });

      if (!projectStageExists) {
        throw new NotFoundException('Project Stage informada não existe');
      }
    }

    console.log('✅ ThreadService - Criando thread no repositório');

    const threadData = {
      ...createThreadDto,
    };

    console.log('📦 ThreadService - Dados para criação:', threadData);

    try {
      const result = await this.threadRepository.create(threadData);
      console.log('✅ ThreadService - Thread criada com sucesso:', result.id);
      return result;
    } catch (error) {
      console.error('❌ ThreadService - Erro no repositório:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Thread'>,
  ): Promise<Thread[] | { data: Thread[]; count: number }> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.threadRepository.findWithQuery(parsedQuery);
  }

  async findOne(id: string): Promise<Thread> {
    const thread = await this.threadRepository.findById(id);
    if (!thread) {
      throw new NotFoundException(`Thread com ID ${id} não encontrada`);
    }
    return thread;
  }

  async update(id: string, updateThreadDto: UpdateThreadDto): Promise<Thread> {
    // Verificar se a thread existe
    await this.findOne(id);

    // Se o projectStageId foi alterado, verificar se a nova projectStage existe
    if (updateThreadDto.projectStageId) {
      const projectStageExists = await this.prisma.projectStage.findUnique({
        where: { id: updateThreadDto.projectStageId },
        select: { id: true },
      });

      if (!projectStageExists) {
        throw new NotFoundException('Project Stage informada não existe');
      }
    }

    return this.threadRepository.update(id, updateThreadDto);
  }

  async remove(id: string): Promise<Thread> {
    // Verificar se a thread existe
    await this.findOne(id);
    return this.threadRepository.hardDelete(id);
  }

  async hardDelete(id: string): Promise<Thread> {
    // Verificar se a thread existe
    await this.findOne(id);
    return this.threadRepository.delete(id);
  }

  async count(query?: ModelQuery<'Thread'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);

    console.log(query, 'ORIGINAL QUERY - COUNT - THREAD');
    console.log(parsedQuery, 'PARSED QUERY - COUNT - THREAD');
    return this.threadRepository.count(parsedQuery);
  }

  async exists(where: any): Promise<boolean> {
    return this.threadRepository.exists(where);
  }
}
