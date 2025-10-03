import {
  BadRequestException,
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
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { ZodError } from 'zod';
import { TagService } from './tag.service';

/**
 * Controller para gerenciamento de tags
 * Implementa validação Zod em todos os endpoints
 */
@Controller('tags')
@UseGuards(JwtAuthGuard)
export class TagController {
  constructor(private readonly tagService: TagService) {}

  /**
   * Método helper para tratar erros de validação Zod
   * Implementa o princípio DRY (Don't Repeat Yourself)
   */
  private handleZodError(error: ZodError) {
    console.error('❌ Erro de validação Zod:', error.errors);
    throw new BadRequestException({
      message: 'Dados inválidos',
      errors: error.errors,
    });
  }

  /**
   * POST /tags
   * Criar nova tag
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    try {
      console.log('🚀 TagController - Criando nova tag:', body);
      const result = await this.tagService.create(body);
      console.log('✅ TagController - Tag criada com sucesso:', result);
      return result;
    } catch (error) {
      if (error instanceof ZodError) {
        this.handleZodError(error);
      }
      console.error('❌ TagController - Erro ao criar tag:', error);
      throw error;
    }
  }

  /**
   * GET /tags
   * Listar todas as tags com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Tag'>) {
    try {
      console.log('🔍 TagController - Buscando tags com query:', query);
      const result = await this.tagService.findAll(query);
      console.log('✅ TagController - Tags encontradas:', result.length);
      return result;
    } catch (error) {
      console.error('❌ TagController - Erro ao buscar tags:', error);
      throw error;
    }
  }

  /**
   * GET /tags/count
   * Contar total de tags
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Tag'>) {
    try {
      console.log('🔢 TagController - Contando tags com query:', query);
      const count = await this.tagService.count(query);
      console.log('✅ TagController - Total de tags:', count);
      return { count };
    } catch (error) {
      console.error('❌ TagController - Erro ao contar tags:', error);
      throw error;
    }
  }

  /**
   * GET /tags/:id
   * Buscar tag por ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      console.log('🔍 TagController - Buscando tag por ID:', id);
      const result = await this.tagService.findOne(id);
      console.log('✅ TagController - Tag encontrada:', result);
      return result;
    } catch (error) {
      console.error('❌ TagController - Erro ao buscar tag:', error);
      throw error;
    }
  }

  /**
   * PATCH /tags/:id
   * Atualizar tag
   */
  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    try {
      console.log('🔄 TagController - Atualizando tag:', id, body);
      const result = await this.tagService.update(id, body);
      console.log('✅ TagController - Tag atualizada com sucesso:', result);
      return result;
    } catch (error) {
      if (error instanceof ZodError) {
        this.handleZodError(error);
      }
      console.error('❌ TagController - Erro ao atualizar tag:', error);
      throw error;
    }
  }

  /**
   * DELETE /tags/:id
   * Deletar tag (soft delete)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    try {
      console.log('🗑️ TagController - Removendo tag:', id);
      await this.tagService.remove(id);
      console.log('✅ TagController - Tag removida com sucesso');
    } catch (error) {
      console.error('❌ TagController - Erro ao remover tag:', error);
      throw error;
    }
  }
}
