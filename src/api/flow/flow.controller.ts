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
import { CreateFlowSchema } from './dto/create-flow';
import { FlowIdSchema, FlowIdType } from './dto/params-flow';
import { UpdateFlowSchema, UpdateFlowType } from './dto/update-flow';
import { FlowService } from './flow.service';

/**
 * Controller para gerenciamento de flows
 * Implementa validação Zod em todos os endpoints
 */
@Controller('flows')
@UseGuards(JwtAuthGuard)
export class FlowController {
  constructor(private readonly flowService: FlowService) {}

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
   * POST /flows
   * Criar um novo flow com validação Zod
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any, @Req() req: any) {
    try {
      console.log('🚀 FlowController - Recebendo requisição para criar flow');
      console.log('📋 FlowController - Body recebido:', body);
      console.log('👤 FlowController - Request user:', req?.user);

      const validatedData = CreateFlowSchema.parse(body);
      console.log('✅ FlowController - Dados validados:', validatedData);

      const userId = req?.user?.sub;
      console.log('👤 FlowController - User ID extraído:', userId);

      if (!userId) {
        console.error(
          '❌ FlowController - User ID não encontrado na requisição',
        );
        throw new BadRequestException('User ID não encontrado');
      }

      console.log('🚀 FlowController - Chamando service para criar flow');
      const result = await this.flowService.create(validatedData, userId);
      console.log('✅ FlowController - Flow criado com sucesso:', result.id);

      return result;
    } catch (error) {
      console.error('❌ FlowController - Erro ao criar flow:', error);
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
   * GET /flows
   * Listar todos os flows com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Flow'>) {
    return this.flowService.findAll(query);
  }

  /**
   * GET /flows/with-stats
   * Listar flows com estatísticas
   */
  @Get('with-stats')
  async findAllWithStats(@Query() query: ModelQuery<'Flow'>) {
    return this.flowService.findAllWithStats(query);
  }

  /**
   * GET /flows/count
   * Contar total de flows
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Flow'>) {
    return { count: await this.flowService.count(query) };
  }

  /**
   * GET /flows/:id
   * Buscar flow por ID com validação Zod
   */
  @Get(':id')
  async findOne(@Param() params: any) {
    try {
      const validatedParams = FlowIdSchema.parse(params);
      return this.flowService.findOne(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /flows/:id/with-nodes
   * Buscar flow com nodes e edges incluídos
   */
  @Get(':id/with-nodes')
  async findOneWithNodes(@Param() params: any) {
    try {
      const validatedParams = FlowIdSchema.parse(params);
      return this.flowService.findOneWithNodesAndEdges(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * GET /flows/:id/stats
   * Buscar estatísticas de um flow
   */
  @Get(':id/stats')
  async getFlowStats(@Param() params: any) {
    try {
      const validatedParams = FlowIdSchema.parse(params);
      return this.flowService.getFlowStats(validatedParams.id);
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /flows/:id
   * Atualizar flow com validação Zod
   */
  @Patch(':id')
  async update(@Param() params: FlowIdType, @Body() body: UpdateFlowType) {
    console.log(
      '🚀 FlowController - Recebendo requisição para atualizar flow',
      params.id,
      body,
    );
    console.log('🔍 Tipo do body:', typeof body);
    console.log('🔍 Keys do body:', Object.keys(body));

    try {
      const validatedParams = FlowIdSchema.parse(params);

      // Debug: Testar validação passo a passo
      console.log('🔍 Antes da validação UpdateFlowSchema');
      const validationResult = UpdateFlowSchema.safeParse(body);

      if (!validationResult.success) {
        console.log('❌ Erro na validação:', validationResult.error.errors);
        throw validationResult.error;
      }

      const validatedData = validationResult.data;
      console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
      console.log('🔍 Keys do validatedData:', Object.keys(validatedData));

      return this.flowService.update(validatedParams.id, validatedData);
    } catch (error) {
      console.log('🚨 Erro capturado:', error);
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /flows/:id
   * Remover flow (soft delete) com validação Zod
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param() params: any) {
    try {
      const validatedParams = FlowIdSchema.parse(params);
      await this.flowService.remove(validatedParams.id);
      return { message: 'Flow removido com sucesso' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * DELETE /flows/:id/hard
   * Remover flow permanentemente (hard delete) com validação Zod
   */
  @Delete(':id/hard')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param() params: any) {
    try {
      const validatedParams = FlowIdSchema.parse(params);
      await this.flowService.hardDelete(validatedParams.id);
      return { message: 'Flow removido permanentemente' };
    } catch (error) {
      this.handleValidationError(error);
    }
  }

  /**
   * PATCH /flows/:id/toggle-status
   * Alternar status do flow
   */
  @Patch(':id/toggle-status')
  async toggleStatus(@Param() params: any) {
    try {
      console.log('🔄 FlowController - Alternando status do flow');
      const validatedParams = FlowIdSchema.parse(params);
      const result = await this.flowService.toggleStatus(validatedParams.id);
      console.log(
        '✅ FlowController - Status alternado com sucesso:',
        result.status,
      );
      return result;
    } catch (error) {
      console.error('❌ FlowController - Erro ao alternar status:', error);
      this.handleValidationError(error);
    }
  }
}
