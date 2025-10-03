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
import { CreateVectorFileSchema } from './dto/create-vector-file';
import { VectorFileIdSchema, VectorFileIdType } from './dto/params-vector-file';
import {
  UpdateVectorFileSchema,
  UpdateVectorFileType,
} from './dto/update-vector-file';
import { VectorFileService } from './vector-file.service';

/**
 * Controller para gerenciamento de VectorFile
 * Implementa validação Zod em todos os endpoints
 */
@Controller('vector-files')
@UseGuards(JwtAuthGuard)
export class VectorFileController {
  constructor(private readonly vectorFileService: VectorFileService) {}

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
   * POST /vector-files
   * Criar um novo VectorFile com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log(
        '🚀 VectorFileController - Recebendo requisição para criar VectorFile',
      );
      console.log('📋 VectorFileController - Body recebido:', body);
      console.log('👤 VectorFileController - Request user:', req?.user);

      const validatedData = CreateVectorFileSchema.parse(body);
      console.log('✅ VectorFileController - Dados validados:', validatedData);

      const userId = req?.user?.sub;
      console.log('👤 VectorFileController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ VectorFileController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      console.log(
        '🚀 VectorFileController - Chamando service para criar VectorFile',
      );
      const result = await this.vectorFileService.create(validatedData, userId);
      console.log(
        '✅ VectorFileController - VectorFile criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error(
        '❌ VectorFileController - Erro ao criar VectorFile:',
        error,
      );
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
   * GET /vector-files
   * Listar todos os VectorFiles com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'VectorFile'>) {
    return this.vectorFileService.findAll(query);
  }

  /**
   * GET /vector-files/count
   * Contar total de VectorFiles
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'VectorFile'>) {
    return { count: await this.vectorFileService.count(query) };
  }

  /**
   * GET /vector-files/by-store/:storeId
   * Buscar VectorFiles por VectorStorage ID
   */
  @Get('by-store/:storeId')
  async findByStoreId(@Param('storeId') storeId: string, @Req() req: any) {
    try {
      const userId = req?.user?.sub;
      if (!userId) {
        throw new BadRequestException('User ID não encontrado');
      }

      return this.vectorFileService.findByStoreId(storeId, userId);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /vector-files/:id
   * Buscar VectorFile por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = VectorFileIdSchema.parse(params);
      return this.vectorFileService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /vector-files/:id
   * Atualizar VectorFile com validação Zod
   */
  @Patch(':id')
  async update(
    @Param() params: VectorFileIdType,
    @Body() body: UpdateVectorFileType,
  ) {
    console.log(
      '🚀 VectorFileController - Recebendo requisição para atualizar VectorFile',
      params.id,
      body,
    );
    console.log('🔍 Tipo do body:', typeof body);
    console.log('🔍 Keys do body:', Object.keys(body));

    try {
      const validatedParams = VectorFileIdSchema.parse(params);

      // Debug: Testar validação passo a passo
      console.log('🔍 Antes da validação UpdateVectorFileSchema');
      const validationResult = UpdateVectorFileSchema.safeParse(body);

      if (!validationResult.success) {
        console.log('❌ Erro na validação:', validationResult.error.errors);
        throw validationResult.error;
      }

      const validatedData = validationResult.data;
      console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
      console.log('🔍 Keys do validatedData:', Object.keys(validatedData));

      return this.vectorFileService.update(validatedParams.id, validatedData);
    } catch (error) {
      console.log('🚨 Erro capturado:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /vector-files/:id
   * Remover VectorFile (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = VectorFileIdSchema.parse(params);
      await this.vectorFileService.remove(validatedParams.id);
      return { message: 'VectorFile removido com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /vector-files/:id/hard
   * Remover VectorFile permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = VectorFileIdSchema.parse(params);
      await this.vectorFileService.hardDelete(validatedParams.id);
      return { message: 'VectorFile removido permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
