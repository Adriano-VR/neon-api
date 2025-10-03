import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ProviderQuery } from 'src/types/infTypes';
import { ProviderService } from './provider.service';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';

/**
 * Controller para gerenciamento de providers
 */
@Controller('providers')
@UseGuards(JwtAuthGuard)
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  /**
   * GET /providers
   * Listar todos os providers com filtros opcionais
   */
  @Get()
  async findAll(@Query() query: ProviderQuery<'Provider'>) {
    console.log(
      '🚀 ProviderController - Recebendo requisição para listar providers',
    );
    console.log('📋 ProviderController - Query recebida:', query);

    const result = await this.providerService.findAll(query);
    console.log('✅ ProviderController - Providers encontrados:', result);

    return result;
  }

  /**
   * GET /providers/count
   * Contar total de providers
   */
  @Get('count')
  async count(@Query() query: ProviderQuery<'Provider'>) {
    console.log('🔢 ProviderController - Contando providers');
    return { count: await this.providerService.count(query) };
  }

  /**
   * GET /providers/:id
   * Buscar provider por ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    console.log('🔍 ProviderController - Buscando provider por ID:', id);

    const result = await this.providerService.findOne(id);
    console.log('✅ ProviderController - Provider encontrado:', result);

    return result;
  }

  /**
   * POST /providers
   * Criar novo provider
   */
  @Post()
  async create(@Body() createProviderDto: CreateProviderDto) {
    console.log('➕ ProviderController - Criando novo provider');
    console.log('📝 ProviderController - Dados recebidos:', createProviderDto);

    const result = await this.providerService.create(createProviderDto);
    console.log('✅ ProviderController - Provider criado:', result);

    return result;
  }

  /**
   * PUT /providers/:id
   * Atualizar provider
   */
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProviderDto: UpdateProviderDto,
  ) {
    console.log('🔄 ProviderController - Atualizando provider:', id);
    console.log('📝 ProviderController - Dados recebidos:', updateProviderDto);

    const result = await this.providerService.update(id, updateProviderDto);
    console.log('✅ ProviderController - Provider atualizado:', result);

    return result;
  }

  /**
   * DELETE /providers/:id
   * Deletar provider
   */
  @Delete(':id')
  async remove(@Param('id') id: string) {
    console.log('🗑️ ProviderController - Deletando provider:', id);

    const result = await this.providerService.remove(id);
    console.log('✅ ProviderController - Provider deletado:', result);

    return result;
  }
}
