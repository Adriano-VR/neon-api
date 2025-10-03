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
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { ZodError } from 'zod';
import { CreateToolSchema } from './dto/create-tool';
import { ToolIdSchema, ToolIdType, ToolSlugSchema } from './dto/params-tool';
import { UpdateToolSchema, UpdateToolType } from './dto/update-tool';
import { ToolService } from './tool.service';

/**
 * Controller para gerenciamento de tools
 * Implementa validação Zod em todos os endpoints
 * Segue o princípio de responsabilidade única (SRP)
 */
@Controller('tools')
@UseGuards(JwtAuthGuard)
export class ToolController {
  constructor(private readonly toolService: ToolService) {}

  /**
   * Método helper para tratar erros de validação Zod
   * Implementa o princípio DRY (Don't Repeat Yourself)
   */
  private handleValidationError(error: any): never {
    if (error instanceof ZodError) {
      throw new BadRequestException({
        message: 'Dados de entrada inválidos',
        errors: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      });
    }
    throw error;
  }

  /**
   * POST /tools
   * Criar uma nova tool com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log('🚀 ToolController - Recebendo requisição para criar tool');
      console.log('📋 ToolController - Body recebido:', body);
      console.log('👤 ToolController - Request user:', req?.user);

      const validatedData = CreateToolSchema.parse(body);
      console.log('✅ ToolController - Dados validados:', validatedData);

      const userId = req?.user?.sub;
      console.log('👤 ToolController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ ToolController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      console.log('🚀 ToolController - Chamando service para criar tool');
      const result = await this.toolService.create(validatedData, userId);
      console.log('✅ ToolController - Tool criada com sucesso:', result.id);

      return result;
    } catch (error) {
      console.error('❌ ToolController - Erro ao criar tool:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * GET /tools
   * Listar todas as tools com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Tool'>) {
    return this.toolService.findAll(query);
  }

  /**
   * GET /tools/count
   * Contar total de tools
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Tool'>) {
    return { count: await this.toolService.count(query) };
  }

  /**
   * GET /tools/:id
   * Buscar tool por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = ToolIdSchema.parse(params);
      return this.toolService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /tools/slug/:slug
   * Buscar tool por slug com validação Zod
   */
  @Get('slug/:slug')
  async findBySlug(@Param() params: any) {
    try {
      const validatedParams = ToolSlugSchema.parse(params);
      return this.toolService.findBySlug(validatedParams.slug);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /tools/:id
   * Atualizar tool com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: ToolIdType, @Body() body: UpdateToolType) {
    console.log(
      '🚀 ToolController - Recebendo requisição para atualizar tool',
      params.id,
      body,
    );

    try {
      const validatedParams = ToolIdSchema.parse(params);
      const validatedData = UpdateToolSchema.parse(body);

      console.log('✅ ToolController - Validação bem-sucedida');
      return this.toolService.update(validatedParams.id, validatedData);
    } catch (error) {
      console.log('🚨 ToolController - Erro capturado:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /tools/:id
   * Remover tool (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = ToolIdSchema.parse(params);
      await this.toolService.remove(validatedParams.id);
      return { message: 'Tool removida com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /tools/:id/hard
   * Remover tool permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = ToolIdSchema.parse(params);
      await this.toolService.hardDelete(validatedParams.id);
      return { message: 'Tool removida permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /tools/:id/toggle-status
   * Alternar status ativo/inativo da tool
   */
  @Patch(':id/toggle-status')
  async toggleStatus(@Param() params: any) {
    try {
      console.log('🔄 ToolController - Alternando status da tool');
      const validatedParams = ToolIdSchema.parse(params);
      const result = await this.toolService.toggleStatus(validatedParams.id);
      console.log(
        '✅ ToolController - Status alternado com sucesso:',
        result.isActive,
      );
      return result;
    } catch (error) {
      console.error('❌ ToolController - Erro ao alternar status:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * GET /tools/agent/:agentId
   * Buscar tools por agente específico
   */
  @Get('agent/:agentId')
  async findByAgent(@Param('agentId') agentId: string) {
    try {
      return this.toolService.findByAgent(agentId);
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
