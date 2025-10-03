import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prompt } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreatePromptDto } from './dto/create-prompt';
import { UpdatePromptDto } from './dto/update-prompt';

@Injectable()
export class PromptService {
  constructor(
    private readonly promptRepository: GenericRepositoryMethod<Prompt>,
    private readonly queryParserService: QueryParserService,
  ) {}

  async create(createPromptDto: CreatePromptDto): Promise<Prompt> {
    console.log(
      '🚀 PromptService - Iniciando criação do prompt:',
      createPromptDto.name,
    );

    try {
      // Gerar slug único
      const slug = this.promptRepository.makeSlug(createPromptDto.name);

      // Verificar se já existe um prompt com o mesmo slug
      const existingPrompt = await this.promptRepository.findBySlug(slug);
      if (existingPrompt) {
        throw new ConflictException('Já existe um prompt com este nome');
      }

      console.log('✨ PromptService - Slug único gerado:', slug);

      const prompt = await this.promptRepository.create({
        ...createPromptDto,
        slug,
      });

      console.log('✅ PromptService - Prompt criado com sucesso:', prompt.id);
      return prompt;
    } catch (error) {
      console.error('❌ PromptService - Erro ao criar prompt:', error);
      throw error;
    }
  }

  async findAll(
    query: ModelQuery<'Prompt'>,
  ): Promise<Prompt[] | { data: Prompt[]; count: number }> {
    console.log('📋 PromptService - Buscando prompts com query:', query);

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      const result = await this.promptRepository.findWithQuery(parsedQuery);

      console.log(
        '✅ PromptService - Prompts encontrados:',
        Array.isArray(result) ? result.length : result.data.length,
      );
      return result;
    } catch (error) {
      console.error('❌ PromptService - Erro ao buscar prompts:', error);
      throw error;
    }
  }

  async count(query: ModelQuery<'Prompt'>): Promise<number> {
    console.log('🔢 PromptService - Contando prompts com query:', query);

    try {
      const parsedQuery = this.queryParserService.parseQuery(query);
      const count = await this.promptRepository.count(parsedQuery);

      console.log('✅ PromptService - Total de prompts:', count);
      return count;
    } catch (error) {
      console.error('❌ PromptService - Erro ao contar prompts:', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<Prompt> {
    console.log('🔍 PromptService - Buscando prompt por ID:', id);

    try {
      const prompt = await this.promptRepository.findById(id);
      if (!prompt) {
        console.log('❌ PromptService - Prompt não encontrado:', id);
        throw new NotFoundException(`Prompt com ID ${id} não encontrado`);
      }

      console.log('✅ PromptService - Prompt encontrado:', prompt.id);
      return prompt;
    } catch (error) {
      console.error('❌ PromptService - Erro ao buscar prompt:', error);
      throw error;
    }
  }

  async findBySlug(slug: string): Promise<Prompt> {
    console.log('🔍 PromptService - Buscando prompt por slug:', slug);

    try {
      const prompt = await this.promptRepository.findBySlug(slug);
      if (!prompt) {
        console.log('❌ PromptService - Prompt não encontrado por slug:', slug);
        throw new NotFoundException(`Prompt com slug ${slug} não encontrado`);
      }

      console.log('✅ PromptService - Prompt encontrado por slug:', prompt.id);
      return prompt;
    } catch (error) {
      console.error(
        '❌ PromptService - Erro ao buscar prompt por slug:',
        error,
      );
      throw error;
    }
  }

  async update(id: string, updatePromptDto: UpdatePromptDto): Promise<Prompt> {
    console.log('✏️ PromptService - Atualizando prompt:', id);

    try {
      // Verificar se o prompt existe
      await this.findOne(id);

      // Se o nome foi alterado, gerar novo slug
      if (updatePromptDto.name) {
        const newSlug = this.promptRepository.makeSlug(updatePromptDto.name);

        // Verificar se o novo slug já existe (exceto para o próprio prompt)
        const existingPrompt = await this.promptRepository.findBySlug(newSlug);
        if (existingPrompt && existingPrompt.id !== id) {
          throw new ConflictException('Já existe um prompt com este nome');
        }

        updatePromptDto.slug = newSlug;
      }

      const prompt = await this.promptRepository.update(id, updatePromptDto);
      console.log(
        '✅ PromptService - Prompt atualizado com sucesso:',
        prompt.id,
      );
      return prompt;
    } catch (error) {
      console.error('❌ PromptService - Erro ao atualizar prompt:', error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    console.log('🗑️ PromptService - Removendo prompt:', id);

    try {
      await this.promptRepository.delete(id);
      console.log('✅ PromptService - Prompt removido com sucesso:', id);
    } catch (error) {
      console.error('❌ PromptService - Erro ao remover prompt:', error);
      throw error;
    }
  }

  async hardDelete(id: string): Promise<void> {
    console.log('💀 PromptService - Removendo prompt permanentemente:', id);

    try {
      await this.promptRepository.hardDelete(id);
      console.log('✅ PromptService - Prompt removido permanentemente:', id);
    } catch (error) {
      console.error(
        '❌ PromptService - Erro ao remover prompt permanentemente:',
        error,
      );
      throw error;
    }
  }
}
