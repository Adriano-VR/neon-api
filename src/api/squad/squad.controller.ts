import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SquadService } from './squad.service';
import { CreateSquadDto } from './dto/create-squad.dto';
import { UpdateSquadDto } from './dto/update-squad.dto';
import { JwtAuthGuard } from '../../auth/jwt.auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Profile } from '@prisma/client';

@ApiTags('Squads')
@Controller('squads')
export class SquadController {
  constructor(private readonly squadService: SquadService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar um novo squad' })
  @ApiResponse({ status: 201, description: 'Squad criado com sucesso' })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou limite de plano atingido',
  })
  @ApiResponse({ status: 403, description: 'Acesso negado ao workspace' })
  async create(
    @Body() createSquadDto: CreateSquadDto,
    @CurrentUser() user: Profile,
  ) {
    console.log('🎯 [SquadController] Criando novo squad');
    console.log(
      '📋 [SquadController] Dados recebidos:',
      JSON.stringify(createSquadDto, null, 2),
    );
    console.log('👤 [SquadController] Usuário:', user.id);

    try {
      const squad = await this.squadService.create(createSquadDto, user.id);
      console.log('✅ [SquadController] Squad criado com sucesso:', squad.id);
      return squad;
    } catch (error) {
      console.error('❌ [SquadController] Erro ao criar squad:', error);

      // Se for erro de limite de plano, logar informações detalhadas
      if (
        error.response &&
        error.response.errorCode === 'PLAN_LIMIT_EXCEEDED'
      ) {
        console.log('📊 [SquadController] Detalhes do limite:');
        console.log(`   - Uso atual: ${error.response.currentUsage}`);
        console.log(`   - Limite: ${error.response.limit}`);
        console.log(`   - Plano atual: ${error.response.currentPlan}`);
        console.log(`   - Plano sugerido: ${error.response.suggestedPlan}`);
        console.log(
          `   - Percentual de uso: ${error.response.usagePercentage}%`,
        );
      }

      throw error;
    }
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar todos os squads com query' })
  @ApiResponse({
    status: 200,
    description: 'Lista de squads retornada com sucesso',
  })
  async findAll(@Query() query: any, @CurrentUser() user: Profile) {
    console.log('🎯 [SquadController] Listando squads com query:', query);

    try {
      console.log('🔍 [SquadController] Chamando squadService.findAll...');
      const squads = await this.squadService.findAll(query);
      console.log(
        '✅ [SquadController] Squads encontrados:',
        Array.isArray(squads) ? squads.length : squads.data?.length,
      );
      return squads;
    } catch (error) {
      console.error('❌ [SquadController] Erro ao buscar squads:', error);
      console.error('❌ [SquadController] Stack trace:', error.stack);
      throw error;
    }
  }

  @Get('available-agents')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Listar agentes disponíveis para adicionar ao squad',
  })
  @ApiResponse({ status: 200, description: 'Lista de agentes disponíveis' })
  async getAvailableAgents(
    @Query('workspaceId') workspaceId: string,
    @CurrentUser() user: Profile,
  ) {
    console.log(
      '🎯 [SquadController] Buscando agentes disponíveis para workspace:',
      workspaceId,
    );
    const agents = await this.squadService.getAvailableAgents(
      workspaceId,
      user.id,
    );
    console.log(
      '✅ [SquadController] Agentes disponíveis encontrados:',
      agents.length,
    );
    return agents;
  }

  @Get('available-models')
  @ApiOperation({ summary: 'Listar modelos disponíveis para squad' })
  @ApiResponse({ status: 200, description: 'Lista de modelos disponíveis' })
  async getAvailableModels() {
    console.log('🎯 [SquadController] Buscando modelos disponíveis');
    const models = await this.squadService.getAvailableModels();
    console.log('✅ [SquadController] Modelos encontrados:', models.length);
    return models;
  }

  @Get('workspace/:workspaceId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar todos os squads do workspace' })
  @ApiResponse({
    status: 200,
    description: 'Lista de squads retornada com sucesso',
  })
  async findAllByWorkspace(
    @Param('workspaceId') workspaceId: string,
    @CurrentUser() user: Profile,
  ) {
    console.log(
      '🎯 [SquadController] Listando squads do workspace:',
      workspaceId,
    );

    try {
      if (!workspaceId) {
        console.log('⚠️ [SquadController] WorkspaceId não fornecido');
        return [];
      }

      console.log(
        '🔍 [SquadController] Chamando squadService.findAllByWorkspace...',
      );
      const squads = await this.squadService.findAllByWorkspace(workspaceId);
      console.log('✅ [SquadController] Squads encontrados:', squads.length);
      return squads;
    } catch (error) {
      console.error('❌ [SquadController] Erro ao buscar squads:', error);
      console.error('❌ [SquadController] Stack trace:', error.stack);
      throw error;
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buscar squad por ID' })
  @ApiResponse({ status: 200, description: 'Squad encontrado com sucesso' })
  @ApiResponse({ status: 404, description: 'Squad não encontrado' })
  async findOne(@Param('id') id: string, @CurrentUser() user: Profile) {
    console.log('🎯 [SquadController] Buscando squad:', id);
    const squad = await this.squadService.findOne(id, user.id);
    console.log('✅ [SquadController] Squad encontrado:', squad.name);
    return squad;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar squad' })
  @ApiResponse({ status: 200, description: 'Squad atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Squad não encontrado' })
  async update(
    @Param('id') id: string,
    @Body() updateSquadDto: UpdateSquadDto,
    @CurrentUser() user: Profile,
  ) {
    console.log('🎯 [SquadController] Atualizando squad:', id);
    const squad = await this.squadService.update(id, updateSquadDto, user.id);
    console.log(
      '✅ [SquadController] Squad atualizado com sucesso:',
      squad.name,
    );
    return squad;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Deletar squad' })
  @ApiResponse({ status: 204, description: 'Squad deletado com sucesso' })
  @ApiResponse({ status: 404, description: 'Squad não encontrado' })
  async remove(@Param('id') id: string, @CurrentUser() user: Profile) {
    console.log('🎯 [SquadController] Deletando squad:', id);
    await this.squadService.remove(id, user.id);
    console.log('✅ [SquadController] Squad deletado com sucesso');
  }

  @Post(':id/agents')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Adicionar agentes ao squad' })
  @ApiResponse({ status: 200, description: 'Agentes adicionados com sucesso' })
  async addAgents(
    @Param('id') id: string,
    @Body() body: { agentIds: string[] },
    @CurrentUser() user: Profile,
  ) {
    console.log('🎯 [SquadController] Adicionando agentes ao squad:', id);
    const squad = await this.squadService.addAgents(id, body.agentIds, user.id);
    console.log('✅ [SquadController] Agentes adicionados com sucesso');
    return squad;
  }

  @Delete(':id/agents/:agentId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover agente do squad' })
  @ApiResponse({ status: 200, description: 'Agente removido com sucesso' })
  async removeAgent(
    @Param('id') id: string,
    @Param('agentId') agentId: string,
    @CurrentUser() user: Profile,
  ) {
    console.log('🎯 [SquadController] Removendo agente do squad:', id, agentId);
    const squad = await this.squadService.removeAgent(id, agentId, user.id);
    console.log('✅ [SquadController] Agente removido com sucesso');
    return squad;
  }
}
