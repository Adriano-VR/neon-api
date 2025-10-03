import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ModelQuery } from 'src/types/infTypes';
import { ModelService } from './model.service';

/**
 * Controller para gerenciamento de models
 */
@Controller('models')
@UseGuards(JwtAuthGuard)
export class ModelController {
  constructor(private readonly modelService: ModelService) {}

  /**
   * GET /models
   * Listar todos os models com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ModelQuery<'Model'>) {
    console.log('🚀 ModelController - Recebendo requisição para listar models');
    console.log('📋 ModelController - Query recebida:', query);

    const result = await this.modelService.findAll(query);
    console.log('✅ ModelController - Models encontrados:', result);

    return result;
  }

  /**
   * GET /models/count
   * Contar total de models
   */
  @Get('count')
  async count(@Query() query: ModelQuery<'Model'>) {
    return { count: await this.modelService.count(query) };
  }
}
