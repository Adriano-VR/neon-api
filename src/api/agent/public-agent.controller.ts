import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ZodError } from 'zod';
import { AgentService } from './agent.service';
import { CreateAgentSchema } from './dto/create-agent';

/**
 * Controller público para criação de agentes
 * Permite criação de agentes sem autenticação
 */
@Controller('agents/public')
export class PublicAgentController {
  constructor(private readonly agentService: AgentService) {}

  /**
   * Método helper para tratar erros de validação Zod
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
   * GET /agents/public
   * Buscar agentes públicos para o marketplace
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findPublic(@Query() query: any) {
    try {
      console.log('🔍 PublicAgentController - Buscando agentes públicos');
      console.log('📋 PublicAgentController - Query recebida:', query);

      const result = await this.agentService.findPublic(query);
      console.log(
        '✅ PublicAgentController - Agentes encontrados:',
        result.length,
      );

      return result;
    } catch (error) {
      console.error(
        '❌ PublicAgentController - Erro ao buscar agentes:',
        error,
      );
      throw error;
    }
  }

  /**
   * GET /agents/public/slug/:slug
   * Buscar agente público por slug
   */
  @Get('slug/:slug')
  @HttpCode(HttpStatus.OK)
  async findBySlug(@Param('slug') slug: string) {
    try {
      console.log(
        '🔍 PublicAgentController - Buscando agente público por slug:',
        slug,
      );

      const agent = await this.agentService.findBySlug(slug);
      console.log('✅ PublicAgentController - Agente encontrado:', agent.id);

      return agent;
    } catch (error) {
      console.error(
        '❌ PublicAgentController - Erro ao buscar agente por slug:',
        error,
      );
      throw error;
    }
  }

  /**
   * POST /agents/public
   * Criar um novo agente sem autenticação
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    try {
      console.log(
        '🚀 PublicAgentController - Recebendo requisição para criar agente público',
      );
      console.log('📋 PublicAgentController - Body recebido:', body);

      const validatedData = CreateAgentSchema.parse(body);
      console.log('✅ PublicAgentController - Dados validados:', validatedData);

      // Usar um ID de usuário padrão para agentes criados via script
      const defaultUserId = '00000000-0000-0000-0000-000000000000';

      console.log(
        '🚀 PublicAgentController - Chamando service para criar agente',
      );
      const result = await this.agentService.create(
        validatedData,
        defaultUserId,
      );
      console.log(
        '✅ PublicAgentController - Agente criado com sucesso:',
        result.id,
      );

      return result;
    } catch (error) {
      console.error('❌ PublicAgentController - Erro ao criar agente:', error);
      this.handleValidationError(error);
    }
  }
}
