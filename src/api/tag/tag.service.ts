import { Injectable } from '@nestjs/common';
import { Tag } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';

@Injectable()
export class TagService {
  constructor(private readonly tagRepository: GenericRepositoryMethod<Tag>) {}

  /**
   * Criar nova tag
   */
  async create(data: any): Promise<Tag> {
    console.log('🚀 TagService - Criando tag:', data);
    return this.tagRepository.create(data);
  }

  /**
   * Buscar todas as tags com filtros
   */
  async findAll(query?: ModelQuery<'Tag'>): Promise<Tag[]> {
    console.log('🔍 TagService - Buscando tags com query:', query);
    if (query) {
      const result = await this.tagRepository.findWithQuery(query);
      return Array.isArray(result) ? result : result.data;
    }
    return this.tagRepository.findAll();
  }

  /**
   * Contar total de tags
   */
  async count(query?: ModelQuery<'Tag'>): Promise<number> {
    console.log('🔢 TagService - Contando tags com query:', query);
    return this.tagRepository.count(query);
  }

  /**
   * Buscar tag por ID
   */
  async findOne(id: string): Promise<Tag> {
    console.log('🔍 TagService - Buscando tag por ID:', id);
    const result = await this.tagRepository.findById(id);
    if (!result) {
      throw new Error('Tag não encontrada');
    }
    return result;
  }

  /**
   * Atualizar tag
   */
  async update(id: string, data: any): Promise<Tag> {
    console.log('🔄 TagService - Atualizando tag:', id, data);
    return this.tagRepository.update(id, data);
  }

  /**
   * Remover tag (soft delete)
   */
  async remove(id: string): Promise<void> {
    console.log('🗑️ TagService - Removendo tag:', id);
    await this.tagRepository.delete(id);
  }
}
