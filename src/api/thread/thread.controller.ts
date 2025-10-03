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
import { CreateThreadSchema } from './dto/create-thread';
import { ThreadIdSchema } from './dto/params-thread';
import { UpdateThreadSchema } from './dto/update-thread';
import { ThreadService } from './thread.service';

/**
 * Controller para gerenciamento de threads
 * Implementa validação Zod em todos os endpoints
 */
@Controller('threads')
@UseGuards(JwtAuthGuard)
export class ThreadController {
  constructor(private readonly threadService: ThreadService) {}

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
   * POST /threads
   * Criar uma nova thread com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    try {
      console.log(
        '🚀 ThreadController - Recebendo requisição para criar thread',
      );
      console.log('📋 ThreadController - Body recebido:', body);

      const validatedData = CreateThreadSchema.parse(body);
      console.log('✅ ThreadController - Dados validados:', validatedData);

      console.log('🚀 ThreadController - Chamando service para criar thread');
      const result = await this.threadService.create(validatedData);
      console.log(
        '✅ ThreadController - Thread criada com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error('❌ ThreadController - Erro ao criar thread:', error);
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
  }

  /**
   * GET /threads
   * Listar todas as threads com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Thread'>) {
    return this.threadService.findAll(query);
  }

  /**
   * GET /threads/count
   * Contar total de threads
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Thread'>) {
    return { count: await this.threadService.count(query) };
  }

  /**
   * GET /threads/:id
   * Buscar thread por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = ThreadIdSchema.parse(params);
      return this.threadService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /threads/:id
   * Atualizar thread com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: any, @Body() body: any) {
    try {
      const validatedParams = ThreadIdSchema.parse(params);
      const validatedData = UpdateThreadSchema.parse(body);
      return this.threadService.update(validatedParams.id, validatedData);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /threads/:id
   * Remover thread (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = ThreadIdSchema.parse(params);
      await this.threadService.remove(validatedParams.id);
      return { message: 'Thread removida com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /threads/:id/hard
   * Remover thread permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = ThreadIdSchema.parse(params);
      await this.threadService.hardDelete(validatedParams.id);
      return { message: 'Thread removida permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
