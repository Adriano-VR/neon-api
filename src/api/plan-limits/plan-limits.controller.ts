import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { PlanLimitsService } from '../../common/services/plan-limits.service';
import { PlanLimitsGuard } from '../../common/guards/plan-limits.guard';
import {
  PlanAction,
  PlanCheckResult,
} from '../../common/types/plan-limits.types';
import { RequirePlanLimit } from '../../common/guards/plan-limits.guard';

@ApiTags('Plan Limits')
@Controller('plan-limits')
export class PlanLimitsController {
  private readonly logger = new Logger(PlanLimitsController.name);

  constructor(private readonly planLimitsService: PlanLimitsService) {}

  @Get('check/:workspaceId/:action')
  @ApiOperation({
    summary: '🔒 Verificar se uma ação é permitida para um workspace',
    description:
      'Verifica se uma ação específica pode ser executada baseada nos limites do plano do workspace',
  })
  @ApiParam({
    name: 'workspaceId',
    description: 'ID do workspace',
    example: 'workspace-123',
  })
  @ApiParam({
    name: 'action',
    description: 'Ação a ser verificada',
    enum: PlanAction,
    example: 'AGENT_CREATION',
  })
  @ApiQuery({
    name: 'quantity',
    description: 'Quantidade para a ação (opcional)',
    required: false,
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Verificação realizada com sucesso',
    schema: {
      type: 'object',
      properties: {
        allowed: { type: 'boolean' },
        currentUsage: { type: 'number' },
        limit: { type: 'number' },
        action: { type: 'string' },
        message: { type: 'string' },
        upgradeRequired: { type: 'boolean' },
        suggestedPlan: { type: 'string' },
        errorCode: { type: 'string' },
        workspaceId: { type: 'string' },
        currentPlan: { type: 'string' },
        usagePercentage: { type: 'number' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Limite do plano excedido',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Workspace não encontrado',
  })
  async checkAction(
    @Param('workspaceId') workspaceId: string,
    @Param('action') action: PlanAction,
    @Query('quantity') quantity?: number,
  ): Promise<PlanCheckResult> {
    this.logger.log(
      `🔍 Verificando ação: ${action} para workspace: ${workspaceId}`,
    );

    const result = await this.planLimitsService.checkPlanLimits(
      workspaceId,
      action,
      quantity || 1,
    );

    this.logger.log(
      `📊 Resultado da verificação: ${result.allowed ? '✅ Permitido' : '❌ Negado'}`,
    );

    return result;
  }

  @Get('usage/:workspaceId')
  @ApiOperation({
    summary: '📊 Obter estatísticas de uso de um workspace',
    description:
      'Retorna o uso atual e limites do workspace para dashboard e monitoramento',
  })
  @ApiParam({
    name: 'workspaceId',
    description: 'ID do workspace',
    example: 'workspace-123',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Estatísticas obtidas com sucesso',
    schema: {
      type: 'object',
      properties: {
        usage: {
          type: 'object',
          properties: {
            agents: { type: 'number' },
            squads: { type: 'number' },
            contacts: { type: 'number' },
            apiCalls: { type: 'number' },
            storage: { type: 'number' },
            integrations: { type: 'number' },
            flows: { type: 'number' },
            boards: { type: 'number' },
            webchat: { type: 'number' },
            modelsWithOwnKeys: { type: 'number' },
            creditPackages: { type: 'number' },
            flowSteps: { type: 'number' },
            agentsPerSquad: { type: 'number' },
          },
        },
        limits: {
          type: 'object',
          properties: {
            agents: { type: 'number' },
            squads: { type: 'number' },
            contacts: { type: 'number' },
            apiCalls: { type: 'number' },
            storage: { type: 'number' },
            integrations: { type: 'number' },
            flows: { type: 'number' },
            boards: { type: 'number' },
            webchat: { type: 'number' },
            modelsWithOwnKeys: { type: 'number' },
            creditPackages: { type: 'number' },
            flowSteps: { type: 'number' },
            agentsPerSquad: { type: 'number' },
          },
        },
        planName: { type: 'string' },
        usagePercentages: {
          type: 'object',
          additionalProperties: { type: 'number' },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Workspace não encontrado',
  })
  async getUsageStats(@Param('workspaceId') workspaceId: string) {
    this.logger.log(
      `📊 Obtendo estatísticas de uso para workspace: ${workspaceId}`,
    );

    const stats = await this.planLimitsService.getUsageStats(workspaceId);

    this.logger.log(
      `✅ Estatísticas obtidas para workspace: ${workspaceId}, plano: ${stats.planName}`,
    );

    return stats;
  }

  @Post('check-batch')
  @ApiOperation({
    summary: '🔒 Verificar múltiplas ações de uma vez',
    description:
      'Verifica se múltiplas ações podem ser executadas simultaneamente',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Verificações realizadas com sucesso',
    schema: {
      type: 'object',
      properties: {
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              action: { type: 'string' },
              allowed: { type: 'boolean' },
              message: { type: 'string' },
            },
          },
        },
        allAllowed: { type: 'boolean' },
        upgradeRequired: { type: 'boolean' },
        suggestedPlan: { type: 'string' },
      },
    },
  })
  async checkBatchActions(
    @Body()
    body: {
      workspaceId: string;
      actions: Array<{
        action: PlanAction;
        quantity?: number;
      }>;
    },
  ) {
    this.logger.log(
      `🔍 Verificando lote de ações para workspace: ${body.workspaceId}`,
    );

    const results = await Promise.all(
      body.actions.map(async ({ action, quantity }) => {
        try {
          const result = await this.planLimitsService.checkPlanLimits(
            body.workspaceId,
            action,
            quantity || 1,
          );

          return {
            action,
            allowed: result.allowed,
            message: result.message,
            upgradeRequired: result.upgradeRequired,
            suggestedPlan: result.suggestedPlan,
          };
        } catch (error) {
          this.logger.error(
            `💥 Erro ao verificar ação ${action}: ${error.message}`,
          );

          return {
            action,
            allowed: false,
            message: `Erro ao verificar: ${error.message}`,
            upgradeRequired: false,
            suggestedPlan: undefined,
          };
        }
      }),
    );

    const allAllowed = results.every((result) => result.allowed);
    const upgradeRequired = results.some((result) => result.upgradeRequired);
    const suggestedPlan = results.find(
      (result) => result.suggestedPlan,
    )?.suggestedPlan;

    this.logger.log(
      `📊 Resultado do lote: ${allAllowed ? '✅ Todas permitidas' : '❌ Algumas negadas'}`,
    );

    return {
      results,
      allAllowed,
      upgradeRequired,
      suggestedPlan,
    };
  }

  @Get('plans/limits')
  @ApiOperation({
    summary: '📋 Obter limites de todos os planos',
    description:
      'Retorna os limites configurados para todos os planos disponíveis',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Limites dos planos obtidos com sucesso',
    schema: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        properties: {
          agents: { type: 'number' },
          squads: { type: 'number' },
          contacts: { type: 'number' },
          apiCalls: { type: 'number' },
          storage: { type: 'number' },
          integrations: { type: 'number' },
          flows: { type: 'number' },
          boards: { type: 'number' },
          webchat: { type: 'number' },
          modelsWithOwnKeys: { type: 'number' },
          creditPackages: { type: 'number' },
          flowSteps: { type: 'number' },
          agentsPerSquad: { type: 'number' },
        },
      },
    },
  })
  async getPlanLimits() {
    this.logger.log('📋 Obtendo limites de todos os planos');

    // Retornar limites hardcoded (pode ser movido para configuração)
    const planLimits = {
      Starter: {
        agents: 5,
        squads: 3,
        contacts: 1000,
        apiCalls: 10000,
        storage: 10 * 1024 * 1024 * 1024, // 10GB
        integrations: 2,
        flows: 5,
        boards: 3,
        webchat: 1,
        modelsWithOwnKeys: 0,
        creditPackages: 1,
        flowSteps: 50,
        agentsPerSquad: 3,
      },
      Pro: {
        agents: 25,
        squads: 10,
        contacts: 10000,
        apiCalls: 100000,
        storage: 100 * 1024 * 1024 * 1024, // 100GB
        integrations: 5,
        flows: 20,
        boards: 10,
        webchat: 3,
        modelsWithOwnKeys: 2,
        creditPackages: 5,
        flowSteps: 200,
        agentsPerSquad: 5,
      },
      Enterprise: {
        agents: -1, // Ilimitado
        squads: -1,
        contacts: -1,
        apiCalls: -1,
        storage: 1024 * 1024 * 1024 * 1024, // 1TB
        integrations: -1,
        flows: -1,
        boards: -1,
        webchat: -1,
        modelsWithOwnKeys: -1,
        creditPackages: -1,
        flowSteps: -1,
        agentsPerSquad: -1,
      },
    };

    this.logger.log('✅ Limites dos planos obtidos com sucesso');

    return planLimits;
  }
}
