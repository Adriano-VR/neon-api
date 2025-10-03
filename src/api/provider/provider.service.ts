import { Injectable, NotFoundException } from '@nestjs/common';
import { Provider } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ProviderQuery } from 'src/types/infTypes';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';

@Injectable()
export class ProviderService {
  constructor(
    private readonly providerRepository: GenericRepositoryMethod<Provider>,
    private readonly queryParserService: QueryParserService,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(
    query: ProviderQuery<'Provider'>,
  ): Promise<Provider[] | { data: Provider[]; count: number }> {
    console.log('🚀 ProviderService - Iniciando busca de providers');
    console.log('📋 ProviderService - Query recebida:', query);

    const parsedQuery = this.queryParserService.parseQuery(query);
    console.log('🔧 ProviderService - Query parseada:', parsedQuery);

    const result = await this.providerRepository.findWithQuery(parsedQuery);
    console.log('✅ ProviderService - Providers encontrados:', result);

    return result;
  }

  async count(query?: ProviderQuery<'Provider'>): Promise<number> {
    console.log('🔢 ProviderService - Contando providers');
    const parsedQuery = this.queryParserService.parseQuery(query);
    return this.providerRepository.count(parsedQuery);
  }

  async findOne(id: string): Promise<Provider> {
    console.log('🔍 ProviderService - Buscando provider por ID:', id);

    const provider = await this.providerRepository.findById(id);

    if (!provider) {
      console.log('❌ ProviderService - Provider não encontrado:', id);
      throw new NotFoundException(`Provider com ID ${id} não encontrado`);
    }

    console.log('✅ ProviderService - Provider encontrado:', provider);
    return provider;
  }

  async create(createProviderDto: CreateProviderDto): Promise<Provider> {
    console.log('➕ ProviderService - Criando novo provider');
    console.log('📝 ProviderService - Dados recebidos:', createProviderDto);

    const provider = await this.providerRepository.create(createProviderDto);
    console.log('✅ ProviderService - Provider criado:', provider);

    return provider;
  }

  async update(
    id: string,
    updateProviderDto: UpdateProviderDto,
  ): Promise<Provider> {
    console.log('🔄 ProviderService - Atualizando provider:', id);
    console.log('📝 ProviderService - Dados recebidos:', updateProviderDto);

    // Verificar se o provider existe
    await this.findOne(id);

    const provider = await this.providerRepository.update(
      id,
      updateProviderDto,
    );
    console.log('✅ ProviderService - Provider atualizado:', provider);

    return provider;
  }

  async remove(id: string): Promise<Provider> {
    console.log('🗑️ ProviderService - Deletando provider:', id);

    // Verificar se o provider existe
    await this.findOne(id);

    const provider = await this.providerRepository.delete(id);
    console.log('✅ ProviderService - Provider deletado:', provider);

    return provider;
  }
}
