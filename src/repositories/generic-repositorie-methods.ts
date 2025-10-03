import { Prisma, PrismaClient, VectorFile } from '@prisma/client';
import { ModelQuery } from 'src/types/infTypes';

export type FindWithQueryResult<T> = T[] | { data: T[]; count: number };

export abstract class GenericRepositoryMethod<T> {
  abstract findWithQuery(query: any): Promise<FindWithQueryResult<T>>;
  abstract create(data: any): Promise<T>;
  abstract update(id: string, data: any, include?: any): Promise<T>;
  abstract delete(id: string): Promise<T>;
  abstract hardDelete(id: string): Promise<T>;
  abstract findAll(): Promise<T[]>;
  abstract findById(id: string): Promise<T | null>;
  abstract findOne(where: any): Promise<T | null>;
  abstract findMany(where?: any): Promise<T[]>;
  abstract exists(where: any): Promise<boolean>;
  abstract createMany(data: any[]): Promise<T[]>;
  abstract updateMany(where: any, data: any): Promise<any>;
  abstract deleteMany(where: any): Promise<any>;
  abstract count(query?: any): Promise<number>;
  abstract makeSlug(name: string): string;
  abstract findBySlug(slug: string): Promise<T | null>;
  abstract createVectorFile(data: any): Promise<VectorFile>;
}

// Classe base para implementações Prisma genéricas
export abstract class PrismaGenericRepository<
  T,
  Q extends Prisma.ModelName,
> extends GenericRepositoryMethod<T> {
  protected abstract entityName: string;
  protected abstract defaultInclude?: any;
  protected abstract prisma: PrismaClient;

  /**
   * Processa dados para criação, tratando relações many-to-many
   * Converte arrays de strings em objetos connect para o Prisma
   */
  private processRelationsForCreate(data: any): any {
    const processedData = { ...data };

    // Se mcpServers é um array de strings, converter para connect
    if (processedData.mcpServers && Array.isArray(processedData.mcpServers)) {
      processedData.mcpServers = {
        connect: processedData.mcpServers.map((id) => ({ id })),
      };
    }

    return processedData;
  }

  private buildFindWithQuery(query: ModelQuery<Q>): any {
    const prismaQuery: any = {
      where: query.where || {},
      orderBy: query.orderBy || undefined,
      skip: query.skip || 0,
      take: query.take || undefined,
    };

    // Adicionar include apenas se existir na query
    if (query && 'include' in query && query.include) {
      prismaQuery.include = query.include;
    }

    // Converter valores numéricos recursivamente
    this.convertNumericValues(prismaQuery);

    // Verificar se o modelo tem o campo deletedAt antes de adicioná-lo
    // Lista de modelos que não têm deletedAt (usando nomes corretos do Prisma)
    const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];

    console.log('🔍 Debug - entityName:', this.entityName);
    console.log('🔍 Debug - modelsWithoutDeletedAt:', modelsWithoutDeletedAt);
    console.log(
      '🔍 Debug - includes:',
      modelsWithoutDeletedAt.includes(this.entityName),
    );

    // if (
    //   !modelsWithoutDeletedAt.includes(this.entityName) &&
    //   !Object.prototype.hasOwnProperty.call(prismaQuery.where, 'deletedAt')
    // ) {
    //   prismaQuery.where.deletedAt = null;
    //   console.log('🔍 Debug - deletedAt adicionado');
    // } else {
    //   console.log('🔍 Debug - deletedAt NÃO adicionado');
    // }

    // Se existe include padrão e não foi especificado na query, usar o padrão
    if (this.defaultInclude && !prismaQuery.include) {
      prismaQuery.include = this.defaultInclude;
    }

    // Se existe orderBy na query, adicionar
    if (query.orderBy) {
      prismaQuery.orderBy = query.orderBy;
    }

    // Se existe take (limit) na query, adicionar
    if (query.take) {
      const takeValue = parseInt(query.take.toString());
      prismaQuery.take = isNaN(takeValue) ? undefined : takeValue;
    }

    // Se existe skip na query, adicionar
    if (query.skip) {
      const skipValue = parseInt(query.skip.toString());
      prismaQuery.skip = isNaN(skipValue) ? undefined : skipValue;
    }

    // Se existe select na query, adicionar (substitui include)
    if (query.select) {
      delete prismaQuery.include;
      prismaQuery.select = query.select;
    }

    return prismaQuery;
  }

  private convertNumericValues(obj: any): void {
    if (!obj || typeof obj !== 'object') return;

    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];

        if (
          typeof value === 'string' &&
          !isNaN(Number(value)) &&
          ['take', 'skip'].includes(key)
        ) {
          // Converter strings numéricas para números
          obj[key] = parseInt(value);
        } else if (typeof value === 'object' && value !== null) {
          // Processar recursivamente objetos e arrays
          this.convertNumericValues(value);
        }
      }
    }
  }

  protected buildCountQuery(query: any): any {
    const prismaQuery: any = {};

    // Se existe where na query, adicionar
    if (query?.where) {
      prismaQuery.where = query.where;
    }

    // Garantir que sempre filtre por entidades não deletadas por padrão
    // A menos que deletedAt seja explicitamente especificado na query
    if (!prismaQuery.where) {
      prismaQuery.where = {};
    }

    // Verificar se o modelo tem o campo deletedAt antes de adicioná-lo
    // Lista de modelos que não têm deletedAt (usando nomes corretos do Prisma)
    const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];

    // if (
    //   !modelsWithoutDeletedAt.includes(this.entityName) &&
    //   !Object.prototype.hasOwnProperty.call(prismaQuery.where, 'deletedAt')
    // ) {
    //   prismaQuery.where.deletedAt = null;
    // }

    return prismaQuery;
  }

  async findWithQuery(query: ModelQuery<Q>): Promise<FindWithQueryResult<T>> {
    console.log('🔍 GenericRepository - Query recebida:', JSON.stringify(query, null, 2));

    try {
      const prismaQuery = this.buildFindWithQuery(query);
      console.log('🔍 GenericRepository - Prisma query:', JSON.stringify(prismaQuery, null, 2));

      const queryToSend = {
        ...prismaQuery,
      }



      const entities = await (this.prisma as any)[this.entityName].findMany(
        prismaQuery,
      );

      console.log('✅ GenericRepository - Entidades encontradas:', entities);

      if (query.getCount) {
        console.log('🔢 GenericRepository - Calculando count...');
        const count = await (this.prisma as any)[this.entityName].count({
          where: prismaQuery.where,
        });
        console.log('🔢 GenericRepository - Count calculado:', count);
        return { data: entities as T[], count };
      }

      return entities as T[];
    } catch (error) {
      console.error('❌ GenericRepository - Erro ao executar query:', error);
      console.error('❌ GenericRepository - Stack trace:', error.stack);
      throw error;
    }
  }

  async count(query?: ModelQuery<Q>): Promise<number> {
    const prismaQuery = this.buildCountQuery(query);

    console.log(
      {
        entity: this.entityName,
        originalQuery: query,
        prismaQuery,
        // parsedQuery: JSON.parse(prismaQuery)
      },
      `count - ${this.entityName}`,
    );

    const count = await (this.prisma as any)[this.entityName].count(
      prismaQuery,
    );
    return count;
  }

  // CRUD Operations
  async create(data: any): Promise<T> {
    if (this.entityName != 'Event') {
      console.log(
        '🔧 GenericRepository - Criando com entityName:',
        this.entityName,
      );
      console.log('🔧 GenericRepository - Dados recebidos:', data);
    }

    try {
      // Usar o nome exato do modelo Prisma (já deve vir correto do módulo)
      console.log('🔧 GenericRepository - Modelo Prisma:', this.entityName);

      // Verificar se todos os campos obrigatórios estão presentes
      console.log('🔧 GenericRepository - Verificando campos obrigatórios...');

      // Processar dados para tratar relações many-to-many
      const processedData = this.processRelationsForCreate(data);
      if (this.entityName != 'Event') {
        console.log(
          `🔧 GenericRepository - Dados processados para criação de ${this.entityName}:`,
          processedData,
        );
      }

      const result = await (this.prisma as any)[this.entityName].create({
        data: processedData,
      });

      if (this.entityName != 'Event') {
        console.log('✅ GenericRepository - Criado com sucesso:', result);

      }
      return result;
    } catch (error) {
      console.error(
        `❌ GenericRepository(${this.entityName}) - Erro ao criar:`,
        error,
      );
      console.error(
        `❌ GenericRepository(${this.entityName}) - Detalhes do erro:`,
        {
          code: error.code,
          meta: error.meta,
          message: error.message,
        },
      );
      throw error;
    }
  }
  async createVectorFile(data: any): Promise<VectorFile> {
    console.log(
      '🔧 GenericRepository - Criando com entityName:',
      'vector_file',
    );
    console.log('🔧 GenericRepository - Dados recebidos:', data);

    try {
      // Usar o nome exato do modelo Prisma (já deve vir correto do módulo)
      console.log('🔧 GenericRepository - Modelo Prisma:', 'vector_file');

      // Verificar se todos os campos obrigatórios estão presentes
      console.log('🔧 GenericRepository - Verificando campos obrigatórios...');

      // Extrair storageId do objeto storage.connect se existir
      const storageId = data.storage?.connect?.id || data.storageId || null;

      // Usar queryRaw devido ao campo Unsupported no modelo VectorFile
      const result = await this.prisma.$queryRaw<any>`
        INSERT INTO vector_file (id, name, meta_data, content, embedding, url, usage, "storageId")
        VALUES (
          gen_random_uuid()::text, 
          ${data.name || null}, 
          ${JSON.stringify(data.meta_data)}::jsonb, 
          ${data.content || 'N/A'}, 
          ${JSON.stringify(data.embedding)}::vector, 
          ${data.url || null},
          ${data.usage ? JSON.stringify(data.usage) : null}::jsonb,
          ${storageId}
        )
        RETURNING id, name, meta_data, content, embedding::text as embedding, "created_at", "updated_at", content_hash, url, usage, "storageId"
      `;
      console.log('✅ GenericRepository - Criado com sucesso:', result);
      return result;
    } catch (error) {
      console.error(
        `❌ GenericRepository(vector_file) - Erro ao criar:`,
        error,
      );
      console.error(`❌ GenericRepository(vector_file) - Detalhes do erro:`, {
        code: error.code,
        meta: error.meta,
        message: error.message,
      });
      throw error;
    }
  }

  async update(id: string, data: any, include?: any): Promise<T> {
    console.log(`🔄 GenericRepository - Atualizando ${this.entityName}:`, id);
    console.log(`📦 GenericRepository - Dados:`, data);

    const result = await (this.prisma as PrismaClient)[this.entityName].update({
      where: {
        id
      },
      data,
      include: include
    });


    console.log(
      `✅ GenericRepository - ${this.entityName} atualizado com sucesso:`,
      result,
    );
    return result;
  }

  async delete(id: string): Promise<T> {
    // Verificar se o modelo tem o campo deletedAt
    const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];

    // if (modelsWithoutDeletedAt.includes(this.entityName)) {
    //   // Se não tem deletedAt, fazer hard delete
    //   return (this.prisma as any)[this.entityName].delete({
    //     where: { id },
    //   });
    // } else {
    //   // Soft delete - marca como deletado
    //   return (this.prisma as any)[this.entityName].update({
    //     where: { id },
    //     data: { deletedAt: new Date() },
    //   });
    // }

    return (this.prisma as any)[this.entityName].delete({
      where: { id },
    });
  }

  async hardDelete(id: string): Promise<T> {
    // Hard delete - remove permanentemente
    return (this.prisma as any)[this.entityName].delete({
      where: { id },
    });
  }

  async findAll(): Promise<T[]> {
    // Verificar se o modelo tem o campo deletedAt
    const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];

    if (modelsWithoutDeletedAt.includes(this.entityName)) {
      return (this.prisma as any)[this.entityName].findMany();
    } else {
      return (this.prisma as any)[this.entityName].findMany({
        where: { deletedAt: null },
      });
    }
  }

  async findById(id: string): Promise<T | null> {
    const query: any = {
      where: { id },
    };

    // Adicionar include padrão se existir
    if (this.defaultInclude) {
      query.include = this.defaultInclude;
    }

    return (this.prisma as any)[this.entityName].findUnique(query);
  }

  async findOne(where: any, query?: any): Promise<T | null> {
    const prismaQuery: any = {
      where,
    };

    // Se existe include na query, adicionar
    if (query?.include) {
      prismaQuery.include = query.include;
    } else if (this.defaultInclude) {
      // Include padrão caso não seja especificado
      prismaQuery.include = this.defaultInclude;
    }

    // Se existe select na query, adicionar (substitui include)
    if (query?.select) {
      delete prismaQuery.include;
      prismaQuery.select = query.select;
    }

    return (this.prisma as any)[this.entityName].findFirst(prismaQuery);
  }

  async findMany(where?: any): Promise<T[]> {
    const query: any = {};
    if (where) {
      query.where = where;
    }
    return (this.prisma as any)[this.entityName].findMany(query);
  }

  async exists(where: any): Promise<boolean> {
    const count = await (this.prisma as any)[this.entityName].count({ where });
    return count > 0;
  }

  async createMany(data: any[]): Promise<T[]> {
    return (this.prisma as any)[this.entityName].createMany({
      data,
    });
  }

  async updateMany(where: any, data: any): Promise<any> {
    return (this.prisma as any)[this.entityName].updateMany({
      where,
      data,
    });
  }

  async deleteMany(where: any): Promise<any> {
    // Hard delete múltiplos registros
    return this.prisma[this.entityName].deleteMany({
      where,
    });
  }

  // Método específico para Profile
  async findByUsername(username: string): Promise<T | null> {
    if (this.entityName !== 'Profile') {
      throw new Error(
        'findByUsername está disponível apenas para o modelo Profile',
      );
    }

    // Usar findFirst para permitir filtrar por deletedAt
    const result = await (this.prisma as any)[this.entityName].findFirst({
      where: {
        username,
        deletedAt: null,
      },
    });

    return result as T | null;
  }

  makeSlug(name: string): string {
    const number = Math.floor(100000 + Math.random() * 900000);

    return (
      name
        .toLowerCase()
        // Substituir acentos e caracteres especiais
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove diacríticos (acentos)
        // Substituir caracteres especiais por hífens
        .replace(/[^a-z0-9\s-]/g, '')
        // Substituir espaços por hífens
        .replace(/\s+/g, '-')
        // Remover hífens consecutivos
        .replace(/-+/g, '-')
        // Remover hífens no início e fim
        .replace(/^-+|-+$/g, '') +
      '-' +
      number
    );
  }

  findBySlug(slug: string): Promise<T | null> {
    return (this.prisma as any)[this.entityName].findUnique({
      where: { slug },
      include: this.defaultInclude,
    });
  }
}
