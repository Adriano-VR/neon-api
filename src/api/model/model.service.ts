import { Injectable } from '@nestjs/common';
import { Model } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';

@Injectable()
export class ModelService {
  constructor(
    private readonly modelRepository: GenericRepositoryMethod<Model>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(
    query: ModelQuery<'Model'>,
  ): Promise<Model[] | { data: Model[]; count: number }> {
    console.log('🚀 ModelService - Iniciando busca de models');
    console.log('📋 ModelService - Query recebida:', JSON.stringify(query, null, 2));

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      console.log('🔧 ModelService - Query parseada:', JSON.stringify(parsedQuery, null, 2));

      const result = await this.modelRepository.findWithQuery(parsedQuery);
      console.log('✅ ModelService - Models encontrados:', result);

      return result;
    } catch (error) {
      console.error('❌ ModelService - Erro ao buscar models:', error);
      console.error('❌ ModelService - Stack trace:', error.stack);
      throw error;
    }
  }

  async count(query?: ModelQuery<'Model'>): Promise<number> {
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.modelRepository.count(parsedQuery);
  }
}
