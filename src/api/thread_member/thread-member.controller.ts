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
import { CreateThreadMemberSchema } from './dto/create-thread-member';
import {
  ThreadMemberEntitySchema,
  ThreadMemberIdSchema,
  ThreadMemberThreadIdSchema,
} from './dto/params-thread-member';
import { UpdateThreadMemberSchema } from './dto/update-thread-member';
import { ThreadMemberService } from './thread-member.service';

/**
 * Controller para gerenciamento de thread members
 * Implementa validação Zod em todos os endpoints
 */
@Controller('thread-members')
@UseGuards(JwtAuthGuard)
export class ThreadMemberController {
  constructor(private readonly threadMemberService: ThreadMemberService) {}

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
   * POST /thread-members
   * Criar um novo thread member com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log(
        '🚀 ThreadMemberController - Recebendo requisição para criar thread member',
      );
      console.log('📋 ThreadMemberController - Body recebido:', body);
      console.log('👤 ThreadMemberController - Request user:', req?.user);

      const validatedData = CreateThreadMemberSchema.parse(body);
      console.log(
        '✅ ThreadMemberController - Dados validados:',
        validatedData,
      );

      const userId = req?.user?.sub;
      console.log('👤 ThreadMemberController - User ID extraído:', userId);

      console.log(
        '🚀 ThreadMemberController - Chamando service para criar thread member',
      );
      const result = await this.threadMemberService.create(
        validatedData,
        userId,
      );
      console.log(
        '✅ ThreadMemberController - Thread member criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error(
        '❌ ThreadMemberController - Erro ao criar thread member:',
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
   * GET /thread-members
   * Listar todos os thread members com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'ThreadMember'>) {
    return this.threadMemberService.findAll(query);
  }

  /**
   * GET /thread-members/count
   * Contar total de thread members
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'ThreadMember'>) {
    return { count: await this.threadMemberService.count(query) };
  }

  /**
   * GET /thread-members/thread/:threadId
   * Buscar thread members por thread ID com validação Zod
   */
  @Get('thread/:threadId')
  async findByThread(@Param() params: any) {
    try {
      const validatedParams = ThreadMemberThreadIdSchema.parse(params);
      return this.threadMemberService.findByThread(validatedParams.threadId);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /thread-members/entity/:entity/:entityId
   * Buscar thread members por entity e entity ID com validação Zod
   */
  @Get('entity/:entity/:entityId')
  async findByEntity(@Param() params: any) {
    try {
      const validatedParams = ThreadMemberEntitySchema.parse(params);
      return this.threadMemberService.findByEntity(
        validatedParams.entity,
        validatedParams.entityId,
      );
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /thread-members/:id
   * Buscar thread member por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = ThreadMemberIdSchema.parse(params);
      return this.threadMemberService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /thread-members/:id
   * Atualizar thread member com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: any, @Body() body: any) {
    try {
      const validatedParams = ThreadMemberIdSchema.parse(params);
      const validatedData = UpdateThreadMemberSchema.parse(body);
      return this.threadMemberService.update(validatedParams.id, validatedData);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /thread-members/:id
   * Remover thread member (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = ThreadMemberIdSchema.parse(params);
      await this.threadMemberService.remove(validatedParams.id);
      return { message: 'Thread member removido com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /thread-members/:id/hard
   * Remover thread member permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = ThreadMemberIdSchema.parse(params);
      await this.threadMemberService.hardDelete(validatedParams.id);
      return { message: 'Thread member removido permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
