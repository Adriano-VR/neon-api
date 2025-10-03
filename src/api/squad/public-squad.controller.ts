import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { SquadService } from './squad.service';

/**
 * Controller público para squads do marketplace
 * Permite busca de squads sem autenticação
 */
@Controller('squads/public')
export class PublicSquadController {
  constructor(private readonly squadService: SquadService) {}

  /**
   * GET /squads/public
   * Buscar squads públicos para o marketplace
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findPublic(@Query() query: any) {
    try {
      console.log('🔍 PublicSquadController - Buscando squads públicos');
      console.log('📋 PublicSquadController - Query recebida:', query);

      const result = await this.squadService.findPublic(query);
      console.log('✅ PublicSquadController - Squads encontrados:', result.length);

      return result;
    } catch (error) {
      console.error('❌ PublicSquadController - Erro ao buscar squads:', error);
      throw error;
    }
  }
}
