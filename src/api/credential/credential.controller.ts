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
} from '@nestjs/common';
import { ModelQuery } from 'src/types/infTypes';
import { ZodError } from 'zod';
import { CredentialService } from './credential.service';
import { CreateCredentialSchema } from './dto/create-credential';
import {
  CredentialIdSchema,
  CredentialUuidSchema,
} from './dto/params-credential';
import { UpdateCredentialSchema } from './dto/update-credential';

/**
 * Controller para gerenciamento de credenciais
 * Implementa validação Zod em todos os endpoints
 */
@Controller('credentials')
export class CredentialController {
  constructor(private readonly credentialService: CredentialService) { }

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
   * POST /credentials
   * Criar uma nova credencial com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    try {
      console.log(
        '🚀 CredentialController - Recebendo requisição para criar credencial',
      );
      console.log('📋 CredentialController - Body recebido:', body);

      const validatedData = CreateCredentialSchema.parse(body);
      console.log('✅ CredentialController - Dados validados:', validatedData);

      console.log(
        '🚀 CredentialController - Chamando service para criar credencial',
      );
      const result = await this.credentialService.create(validatedData);
      console.log(
        '✅ CredentialController - Credencial criada com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error(
        '❌ CredentialController - Erro ao criar credencial:',
        error,
      );
      this.handleValidationError(error);
    }
  }

  /**
   * GET /credentials
   * Listar todas as credenciais com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Credential'>) {
    return this.credentialService.findAll(query);
  }

  /**
   * GET /credentials/count
   * Contar total de credenciais
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Credential'>) {
    return { count: await this.credentialService.count(query) };
  }

  /**
   * GET /credentials/:id
   * Buscar credencial por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = CredentialIdSchema.parse(params);
      return this.credentialService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /credentials/uuid/:uuid
   * Buscar credencial por UUID com validação Zod
   */
  @Get('uuid/:uuid')
  async findByUuid(@Param() params: any) {
    try {
      const validatedParams = CredentialUuidSchema.parse(params);
      return this.credentialService.findByUuid(validatedParams.uuid);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /credentials/:id
   * Atualizar credencial com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: any, @Body() body: any, @Query() include: any) {
    try {
      console.log(
        '🚀 CredentialController - Recebendo requisição de atualização',
      );
      console.log('📦 CredentialController - Params:', params);
      console.log('📦 CredentialController - Body:', body);


      console.log('📦 CredentialController - Query include:', include);

      const validatedParams = CredentialIdSchema.parse(params);
      const validatedData = UpdateCredentialSchema.parse(body);

      console.log(
        '🔍 CredentialController - validatedParams:',
        validatedParams,
      );
      console.log('🔍 CredentialController - validatedData:', validatedData);
      console.log('🔍 CredentialController - updateDto:', validatedData);

      const result = await this.credentialService.update(
        validatedParams.id,
        validatedData,
        include
      );
      console.log(
        '✅ CredentialController - Credencial atualizada com sucesso:',
        result,
      );
      return result;
    } catch (error) {
      console.error('❌ CredentialController - Erro na atualização:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /credentials/:id
   * Remover credencial (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = CredentialIdSchema.parse(params);
      await this.credentialService.remove(validatedParams.id);
      return { message: 'Credential removida com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /credentials/:id/hard
   * Remover credencial permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.OK)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = CredentialIdSchema.parse(params);
      const res = await this.credentialService.hardDelete(validatedParams.id);
      return res;
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
