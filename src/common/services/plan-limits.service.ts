import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PlanAction,
  PlanCheckResult,
  PlanLimits,
  PlanUsage,
  PlanLimitConfig,
} from '../types/plan-limits.types';

@Injectable()
export class PlanLimitsService {
  private readonly logger = new Logger(PlanLimitsService.name);

  // Configuração dos limites por ação
  private readonly actionConfigs: Record<PlanAction, PlanLimitConfig> = {
    [PlanAction.AGENT_CREATION]: {
      action: PlanAction.AGENT_CREATION,
      field: 'agents',
      message: 'Limite de agentes atingido para este plano',
    },
    [PlanAction.SQUAD_CREATION]: {
      action: PlanAction.SQUAD_CREATION,
      field: 'squads',
      message: 'Limite de squads atingido para este plano',
    },
    [PlanAction.CONTACT_IMPORT]: {
      action: PlanAction.CONTACT_IMPORT,
      field: 'contacts',
      message: 'Limite de contatos atingido para este plano',
    },
    [PlanAction.API_CALL]: {
      action: PlanAction.API_CALL,
      field: 'apiCalls',
      message: 'Limite de chamadas de API atingido para este plano',
    },
    [PlanAction.STORAGE_UPLOAD]: {
      action: PlanAction.STORAGE_UPLOAD,
      field: 'storage',
      message: 'Limite de armazenamento atingido para este plano',
    },
    [PlanAction.INTEGRATION_ADD]: {
      action: PlanAction.INTEGRATION_ADD,
      field: 'integrations',
      message: 'Limite de integrações atingido para este plano',
    },
    [PlanAction.FLOW_CREATION]: {
      action: PlanAction.FLOW_CREATION,
      field: 'flows',
      message: 'Limite de fluxos atingido para este plano',
    },
    [PlanAction.BOARD_CREATION]: {
      action: PlanAction.BOARD_CREATION,
      field: 'boards',
      message: 'Limite de quadros atingido para este plano',
    },
    [PlanAction.WEBCHAT_CREATION]: {
      action: PlanAction.WEBCHAT_CREATION,
      field: 'webchat',
      message: 'Limite de webchats atingido para este plano',
    },
    [PlanAction.MODEL_WITH_OWN_KEYS]: {
      action: PlanAction.MODEL_WITH_OWN_KEYS,
      field: 'modelsWithOwnKeys',
      message: 'Limite de modelos com chaves próprias atingido para este plano',
    },
    [PlanAction.CREDIT_PACKAGE_CREATION]: {
      action: PlanAction.CREDIT_PACKAGE_CREATION,
      field: 'creditPackages',
      message: 'Limite de pacotes de crédito atingido para este plano',
    },
  };

  constructor(private readonly prisma: PrismaService) {}

  /**
   * 🔒 Verifica se uma ação é permitida baseada nos limites do plano
   */
  async checkPlanLimits(
    workspaceId: string,
    action: PlanAction,
    quantity: number = 1,
  ): Promise<PlanCheckResult> {
    this.logger.log(
      `🔒 Verificando limites para workspace: ${workspaceId}, ação: ${action}`,
    );

    try {
      // 1. Obter dados do workspace e plano
      const workspace = await this.getWorkspaceWithPlan(workspaceId);
      if (!workspace) {
        throw new Error(`Workspace não encontrado: ${workspaceId}`);
      }

      // 2. Obter limites do plano

      const planName = workspace.subscription?.price?.product?.name || 'Free';

      const planLimits = this.getPlanLimits(planName);

      // 3. Obter uso atual
      const currentUsage = await this.getCurrentUsage(workspaceId);

      // 4. Obter configuração da ação
      const actionConfig = this.actionConfigs[action];
      if (!actionConfig) {
        throw new Error(`Ação não configurada: ${action}`);
      }

      // 5. Verificar limite
      const field = actionConfig.field;
      const currentValue = currentUsage[field] || 0;
      const limit = planLimits[field];
      const newValue = currentValue + quantity;

      this.logger.log(
        `📊 Verificação: ${field} - Atual: ${currentValue}, Limite: ${limit}, Novo: ${newValue}`,
      );

      // Para limites ilimitados (-1), sempre permitir
      const allowed = limit === -1 ? true : newValue <= limit;
      const usagePercentage = limit === -1 ? 0 : Math.round((newValue / limit) * 100);

      // 6. Determinar se upgrade é necessário
      const upgradeRequired = !allowed;
      const suggestedPlan = upgradeRequired
        ? this.getSuggestedPlan(planName)
        : undefined;

      const result: PlanCheckResult = {
        allowed,
        currentUsage: currentValue,
        limit,
        action,
        message: actionConfig.message,
        upgradeRequired,
        suggestedPlan,
        errorCode: upgradeRequired ? 'PLAN_LIMIT_EXCEEDED' : undefined,
        workspaceId,
        currentPlan: planName,
        usagePercentage,
      };

      if (allowed) {
        this.logger.log(
          `✅ Limite permitido: ${currentValue}/${limit} ${field}`,
        );
      } else {
        this.logger.warn(
          `❌ Limite excedido: ${currentValue}/${limit} ${field}`,
        );
      }

      return result;
    } catch (error) {
      this.logger.error(`💥 Erro ao verificar limites: ${error.message}`);
      throw error;
    }
  }

  /**
   * 🏢 Obtém workspace com informações do plano
   */
  private async getWorkspaceWithPlan(workspaceId: string) {
    return this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: {
        id: true,
        name: true,
        subscription: {
          select: {
            status: true,
            currentPeriodEnd: true,
            price: {
              select: {
                product: {
                  select: {
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  /**
   * 📊 Obtém uso atual do workspace
   */
  private async getCurrentUsage(workspaceId: string): Promise<PlanUsage> {
    const [agentsCount, squadsCount, contactsCount, flowsCount] =
      await Promise.all([
        this.prisma.agent.count({ where: { workspaceId } }),
        this.prisma.squad.count({ where: { workspaceId } }),
        this.prisma.contact.count({ where: { workspaceId } }),
        this.prisma.flow.count({ where: { workspaceId } }),
      ]);

    // Para API calls e storage, você pode implementar um sistema de métricas
    // Por enquanto, vamos usar valores mockados
    const apiCalls = 0; // Implementar contador de API calls
    const storage = 0; // Implementar contador de storage
    const flowSteps = 0; // Implementar contador de passos de fluxo
    const agentsPerSquad = 0; // Implementar cálculo de agentes por squad

    return {
      agents: agentsCount,
      squads: squadsCount,
      contacts: contactsCount,
      apiCalls,
      storage,
      integrations: 0, // Implementar quando o modelo estiver disponível
      flows: flowsCount,
      boards: 0, // Implementar quando o modelo estiver disponível
      webchat: 0, // Implementar quando o modelo estiver disponível
      modelsWithOwnKeys: 0, // Implementar quando o modelo estiver disponível
      creditPackages: 0, // Implementar quando o modelo estiver disponível
      flowSteps,
      agentsPerSquad,
    };
  }

  /**
   * 🎯 Obtém limites baseados no nome do plano
   * Baseado na documentação em apps/docs-dev/content/docs/billing/plans.mdx
   */
  private getPlanLimits(planName: string): PlanLimits {
    const limits: Record<string, PlanLimits> = {
      'Free': {
        agents: 3,
        squads: 1,
        contacts: 100,
        apiCalls: 50, // conversas mensais
        storage: 1 * 1024 * 1024 * 1024, // 1GB em bytes
        integrations: 1, // WhatsApp Web
        flows: 1,
        boards: 1,
        webchat: 1,
        modelsWithOwnKeys: 2,
        creditPackages: 1,
        flowSteps: 10,
        agentsPerSquad: 3,
      },

      'Plus': {
        agents: 7,
        squads: 2,
        contacts: 5000,
        apiCalls: 1000, // conversas mensais
        storage: 10 * 1024 * 1024 * 1024, // 10GB em bytes
        integrations: 13, // 3 WhatsApp Web + 1 WhatsApp API + 10 credenciais
        flows: 10,
        boards: -1, // Ilimitados
        webchat: 3,
        modelsWithOwnKeys: 10,
        creditPackages: 1,
        flowSteps: 50,
        agentsPerSquad: 7,
      },
      'Plus+': {
        agents: 15,
        squads: 4,
        contacts: 15000,
        apiCalls: 5000, // conversas mensais
        storage: 25 * 1024 * 1024 * 1024, // 25GB em bytes
        integrations: 28, // 5 WhatsApp Web + 3 WhatsApp API + 20 credenciais
        flows: -1, // Ilimitados
        boards: -1, // Ilimitados
        webchat: 5,
        modelsWithOwnKeys: -1, // Ilimitados
        creditPackages: 1,
        flowSteps: -1, // Ilimitados
        agentsPerSquad: 15,
      },
      'Pro': {
        agents: -1, // Ilimitados
        squads: -1, // Ilimitados
        contacts: 100000,
        apiCalls: 50000, // conversas mensais
        storage: 100 * 1024 * 1024 * 1024, // 100GB em bytes
        integrations: -1, // Ilimitados (exceto WhatsApp API: 10)
        flows: -1, // Ilimitados
        boards: -1, // Ilimitados
        webchat: -1, // Ilimitados
        modelsWithOwnKeys: -1, // Ilimitados
        creditPackages: 1,
        flowSteps: -1, // Ilimitados
        agentsPerSquad: -1, // Ilimitados
      },
      // Manter compatibilidade com nomes antigos
      'Starter': {
        agents: 3,
        squads: 1,
        contacts: 100,
        apiCalls: 50,
        storage: 1 * 1024 * 1024 * 1024,
        integrations: 1,
        flows: 1,
        boards: 1,
        webchat: 1,
        modelsWithOwnKeys: 2,
        creditPackages: 1,
        flowSteps: 10,
        agentsPerSquad: 3,
      },
      'Enterprise': {
        agents: -1,
        squads: -1,
        contacts: -1,
        apiCalls: -1,
        storage: 1024 * 1024 * 1024 * 1024, // 1TB em bytes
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

    return limits[planName] || limits['Free'];
  }

  /**
   * 🚀 Sugere plano para upgrade
   */
  private getSuggestedPlan(currentPlan: string): string {
    const suggestions: Record<string, string> = {
      'Free': 'Plus',
      'Plus': 'Plus+',
      'Plus+': 'Pro',
      'Pro': 'Pro',
      // Manter compatibilidade com nomes antigos
      'Starter': 'Plus',
      'Enterprise': 'Pro',
    };

    return suggestions[currentPlan] || 'Plus';
  }

  /**
   * 📈 Obtém estatísticas de uso para dashboard
   */
  async getUsageStats(workspaceId: string) {
    const usage = await this.getCurrentUsage(workspaceId);
    const workspace = await this.getWorkspaceWithPlan(workspaceId);

    if (!workspace) {
      throw new Error(`Workspace não encontrado: ${workspaceId}`);
    }

    const planName = workspace.subscription?.price?.product?.name || 'Free';
    const limits = this.getPlanLimits(planName);

    return {
      usage,
      limits,
      planName,
      usagePercentages: Object.keys(usage).reduce(
        (acc, key) => {
          const field = key as keyof PlanUsage;
          const current = usage[field];
          const limit = limits[field];

          if (limit === -1) {
            acc[field] = 0; // Ilimitado
          } else {
            acc[field] = Math.round((current / limit) * 100);
          }

          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }
}
