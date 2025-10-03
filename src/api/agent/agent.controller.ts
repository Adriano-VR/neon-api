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
import { AgentService } from './agent.service';
import { CreateAgentSchema } from './dto/create-agent';
import {
  AgentIdSchema,
  AgentIdType,
  AgentSlugSchema,
} from './dto/params-agent';
import { UpdateAgentSchema, UpdateAgentType } from './dto/update-agent';

/**
 * Controller para gerenciamento de agentes
 * Implementa validação Zod em todos os endpoints
 */
@Controller('agents')
@UseGuards(JwtAuthGuard)
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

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
   * POST /agents
   * Criar um novo agente com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log(
        '🚀 AgentController - Recebendo requisição para criar agente',
      );
      console.log('📋 AgentController - Body recebido:', body);
      console.log('👤 AgentController - Request user:', req?.user);

      const validatedData = CreateAgentSchema.parse(body);
      console.log('✅ AgentController - Dados validados:', validatedData);

      const userId = req?.user?.sub;
      console.log('👤 AgentController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ AgentController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      console.log('🚀 AgentController - Chamando service para criar agente');
      const result = await this.agentService.create(validatedData, userId);
      console.log('✅ AgentController - Agente criado com sucesso:', result.id);

      return result;
    } catch (error) {
      console.error('❌ AgentController - Erro ao criar agente:', error);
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
   * GET /agents
   * Listar todos os agentes com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Agent'>) {
    return this.agentService.findAll(query);
  }

  /**
   * GET /agents/count
   * Contar total de agentes
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Agent'>) {
    return { count: await this.agentService.count(query) };
  }

  /**
   * GET /agents/:id
   * Buscar agente por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = AgentIdSchema.parse(params);
      return this.agentService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /agents/slug/:slug
   * Buscar agente por slug com validação Zod
   */
  @Get('slug/:slug')
  async findBySlug(@Param() params: any) {
    try {
      const validatedParams = AgentSlugSchema.parse(params);
      return this.agentService.findBySlug(validatedParams.slug);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /agents/:id
   * Atualizar agente com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: AgentIdType, @Body() body: UpdateAgentType) {
    console.log(
      '🚀 AgentController - Recebendo requisição para atualizar agente',
      params.id,
      body,
    );
    console.log('🔍 Tipo do body:', typeof body);
    console.log('🔍 Keys do body:', Object.keys(body));

    try {
      const validatedParams = AgentIdSchema.parse(params);

      // Debug: Testar validação passo a passo
      console.log('🔍 Antes da validação UpdateAgentSchema');
      const validationResult = UpdateAgentSchema.safeParse(body);

      if (!validationResult.success) {
        console.log('❌ Erro na validação:', validationResult.error.errors);
        throw validationResult.error;
      }

      const validatedData = validationResult.data;
      console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
      console.log('🔍 Keys do validatedData:', Object.keys(validatedData));

      return this.agentService.update(validatedParams.id, validatedData);
    } catch (error) {
      console.log('🚨 Erro capturado:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /agents/:id
   * Remover agente (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = AgentIdSchema.parse(params);
      await this.agentService.remove(validatedParams.id);
      return { message: 'Agente removido com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /agents/:id/hard
   * Remover agente permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = AgentIdSchema.parse(params);
      await this.agentService.hardDelete(validatedParams.id);
      return { message: 'Agente removido permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /agents/:id/toggle-status
   * Alternar status de publicação do agente
   */
  @Patch(':id/toggle-status')
  async toggleStatus(@Param() params: any) {
    try {
      console.log('🔄 AgentController - Alternando status do agente');
      const validatedParams = AgentIdSchema.parse(params);
      const result = await this.agentService.toggleStatus(validatedParams.id);
      console.log(
        '✅ AgentController - Status alternado com sucesso:',
        result.is_published,
      );
      return result;
    } catch (error) {
      console.error('❌ AgentController - Erro ao alternar status:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * POST /agents/:id/subagents
   * Adicionar subagente ao agente
   */
  @Post(':id/subagents')
  async addSubagent(
    @Param() params: any,
    @Body() body: { subagentId: string },
  ) {
    try {
      console.log('👥 AgentController - Adicionando subagente:', {
        agentId: params.id,
        subagentId: body.subagentId,
      });
      const validatedParams = AgentIdSchema.parse(params);
      const result = await this.agentService.addSubagent(
        validatedParams.id,
        body.subagentId,
      );
      console.log('✅ AgentController - Subagente adicionado com sucesso');
      return result;
    } catch (error) {
      console.error('❌ AgentController - Erro ao adicionar subagente:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /agents/:id/subagents/:subagentId
   * Remover subagente do agente
   */
  @Delete(':id/subagents/:subagentId')
  async removeSubagent(@Param() params: any) {
    try {
      console.log('👥 AgentController - Removendo subagente:', {
        agentId: params.id,
        subagentId: params.subagentId,
      });
      const validatedParams = AgentIdSchema.parse(params);
      const result = await this.agentService.removeSubagent(
        validatedParams.id,
        params.subagentId,
      );
      console.log('✅ AgentController - Subagente removido com sucesso');
      return result;
    } catch (error) {
      console.error('❌ AgentController - Erro ao remover subagente:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * GET /agents/:id/subagents
   * Buscar subagentes do agente
   */
  @Get(':id/subagents')
  async getSubagents(@Param() params: any) {
    try {
      console.log(
        '👥 AgentController - Buscando subagentes do agente:',
        params.id,
      );
      const validatedParams = AgentIdSchema.parse(params);
      const result = await this.agentService.getSubagents(validatedParams.id);
      console.log(
        '✅ AgentController - Subagentes encontrados:',
        result.length,
      );
      return result;
    } catch (error) {
      console.error('❌ AgentController - Erro ao buscar subagentes:', error);
      this.handleValidationError(error);
    }
  }
}
