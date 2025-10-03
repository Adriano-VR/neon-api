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
import { ContactService } from './contact.service';
import { CreateContactSchema } from './dto/create-contact';
import { ContactEmailSchema, ContactIdSchema } from './dto/params-contact';
import { UpdateContactSchema } from './dto/update-contact';

/**
 * Controller para gerenciamento de contatos
 * Implementa validação Zod em todos os endpoints
 */
@Controller('contacts')
@UseGuards(JwtAuthGuard)
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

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
   * POST /contacts
   * Criar um novo contato com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log(
        '🚀 ContactController - Recebendo requisição para criar contato',
      );
      console.log('📋 ContactController - Body recebido:', body);
      console.log('👤 ContactController - Request user:', req?.user);

      const validatedData = CreateContactSchema.parse(body);
      console.log('✅ ContactController - Dados validados:', validatedData);

      console.log('🚀 ContactController - Chamando service para criar contato');
      const result = await this.contactService.create(validatedData);
      console.log(
        '✅ ContactController - Contato criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error('❌ ContactController - Erro ao criar contato:', error);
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
   * GET /contacts
   * Listar todos os contatos com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Contact'>) {
    return this.contactService.findAll(query);
  }

  /**
   * GET /contacts/count
   * Contar total de contatos
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Contact'>) {
    return { count: await this.contactService.count(query) };
  }

  /**
   * GET /contacts/:id
   * Buscar contato por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = ContactIdSchema.parse(params);
      return this.contactService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /contacts/:id/details
   * Buscar detalhes completos do contato com channels, threads e dialogs
   */
  @Get(':id/details')
  async findDetails(@Param() params: any) {
    try {
      const validatedParams = ContactIdSchema.parse(params);
      return this.contactService.findDetails(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /contacts/email/:email
   * Buscar contato por email com validação Zod
   */
  @Get('email/:email')
  async findByEmail(@Param() params: any) {
    try {
      const validatedParams = ContactEmailSchema.parse(params);
      return this.contactService.findByEmail(validatedParams.email);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /contacts/:id
   * Atualizar contato com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: any, @Body() body: any) {
    try {
      const validatedParams = ContactIdSchema.parse(params);
      const validatedData = UpdateContactSchema.parse(body);
      return this.contactService.update(validatedParams.id, validatedData);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /contacts/:id
   * Remover contato (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = ContactIdSchema.parse(params);
      await this.contactService.remove(validatedParams.id);
      return { message: 'Contato removido com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /contacts/:id/hard
   * Remover contato permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = ContactIdSchema.parse(params);
      await this.contactService.hardDelete(validatedParams.id);
      return { message: 'Contato removido permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }
}
