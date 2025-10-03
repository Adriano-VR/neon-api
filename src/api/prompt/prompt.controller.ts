import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { ModelQuery } from 'src/types/infTypes';
import { CreatePromptDto, CreatePromptSchema } from './dto/create-prompt';
import {
  PromptIdDto,
  PromptIdSchema,
  PromptSlugDto,
  PromptSlugSchema,
} from './dto/params-prompt';
import { UpdatePromptDto, UpdatePromptSchema } from './dto/update-prompt';
import { PromptService } from './prompt.service';

/**
 * Controller para gerenciamento de prompts
 * Implementa validação Zod em todos os endpoints
 */
@Controller('prompts')
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  /**
   * POST /prompts
   * Criar um novo prompt com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(new ZodValidationPipe(CreatePromptSchema))
    createPromptDto: CreatePromptDto,
  ) {
    console.log(
      '🚀 PromptController - Criando novo prompt:',
      createPromptDto.name,
    );
    return this.promptService.create(createPromptDto);
  }

  /**
   * GET /prompts
   * Listar todos os prompts com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Prompt'>) {
    console.log('📋 PromptController - Listando prompts com query:', query);
    return this.promptService.findAll(query);
  }

  /**
   * GET /prompts/count
   * Contar total de prompts
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Prompt'>) {
    console.log('🔢 PromptController - Contando prompts com query:', query);
    return { count: await this.promptService.count(query) };
  }

  /**
   * GET /prompts/:id
   * Buscar prompt por ID com validação Zod
   */
  @Get(':id')
  async findOne(
    @Param(new ZodValidationPipe(PromptIdSchema))
    params: PromptIdDto,
  ) {
    console.log('🔍 PromptController - Buscando prompt por ID:', params.id);
    return this.promptService.findOne(params.id);
  }

  /**
   * GET /prompts/slug/:slug
   * Buscar prompt por slug com validação Zod
   */
  @Get('slug/:slug')
  async findBySlug(
    @Param(new ZodValidationPipe(PromptSlugSchema))
    params: PromptSlugDto,
  ) {
    console.log('🔍 PromptController - Buscando prompt por slug:', params.slug);
    return this.promptService.findBySlug(params.slug);
  }

  /**
   * PATCH /prompts/:id
   * Atualizar prompt com validação Zod
   */
  @Patch(':id')
  async update(
    @Param(new ZodValidationPipe(PromptIdSchema))
    params: PromptIdDto,
    @Body(new ZodValidationPipe(UpdatePromptSchema))
    updatePromptDto: UpdatePromptDto,
  ) {
    console.log('✏️ PromptController - Atualizando prompt:', params.id);
    return this.promptService.update(params.id, updatePromptDto);
  }

  /**
   * DELETE /prompts/:id
   * Remover prompt (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param(new ZodValidationPipe(PromptIdSchema))
    params: PromptIdDto,
  ) {
    console.log('🗑️ PromptController - Removendo prompt:', params.id);
    await this.promptService.remove(params.id);
    return { message: 'Prompt removido com sucesso' };
  }

  /**
   * DELETE /prompts/:id/hard
   * Remover prompt permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(
    @Param(new ZodValidationPipe(PromptIdSchema))
    params: PromptIdDto,
  ) {
    console.log(
      '💀 PromptController - Removendo prompt permanentemente:',
      params.id,
    );
    await this.promptService.hardDelete(params.id);
    return { message: 'Prompt removido permanentemente' };
  }
}
