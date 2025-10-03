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
import { DialogService } from './dialog.service';
import { CreateDialogSchema } from './dto/create-dialog';
import { DialogIdSchema, DialogUuidSchema } from './dto/params-dialog';
import { UpdateDialogSchema } from './dto/update-dialog';

/**
 * Controller para gerenciamento de dialogs
 * Implementa validação Zod em todos os endpoints
 */
@Controller('dialogs')
@UseGuards(JwtAuthGuard)
export class DialogController {
  constructor(private readonly dialogService: DialogService) {}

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
   * POST /dialogs
   * Criar um novo dialog com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    try {
      console.log(
        '🚀 DialogController - Recebendo requisição para criar dialog',
      );
      console.log('📋 DialogController - Body recebido:', body);

      const validatedData = CreateDialogSchema.parse(body);
      console.log('✅ DialogController - Dados validados:', validatedData);

      console.log('🚀 DialogController - Chamando service para criar dialog');
      const result = await this.dialogService.create(validatedData);
      console.log(
        '✅ DialogController - Dialog criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error('❌ DialogController - Erro ao criar dialog:', error);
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
   * GET /dialogs
   * Listar todos os dialogs com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Dialog'>) {
    return this.dialogService.findAll(query);
  }

  /**
   * GET /dialogs/count
   * Contar total de dialogs
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Dialog'>) {
    return { count: await this.dialogService.count(query) };
  }

  /**
   * GET /dialogs/:id
   * Buscar dialog por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = DialogIdSchema.parse(params);
      return this.dialogService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /dialogs/uuid/:uuid
   * Buscar dialog por UUID com validação Zod
   */
  @Get('uuid/:uuid')
  async findByUuid(@Param() params: any) {
    try {
      const validatedParams = DialogUuidSchema.parse(params);
      return this.dialogService.findByUuid(validatedParams.uuid);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /dialogs/:id
   * Atualizar dialog com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: any, @Body() body: any) {
    try {
      const validatedParams = DialogIdSchema.parse(params);
      const validatedData = UpdateDialogSchema.parse(body);
      return this.dialogService.update(validatedParams.id, validatedData);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /dialogs/:id
   * Remover dialog (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = DialogIdSchema.parse(params);
      await this.dialogService.remove(validatedParams.id);
      return { message: 'Dialog removido com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /dialogs/:id/hard
   * Remover dialog permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = DialogIdSchema.parse(params);
      await this.dialogService.hardDelete(validatedParams.id);
      return { message: 'Dialog removido permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
