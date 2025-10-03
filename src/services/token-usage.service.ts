import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LimitStatus } from '@prisma/client';

// Interface para definir custos por modelo
interface ModelPricing {
  inputTokenPrice: number; // Preço por 1000 tokens de entrada
  outputTokenPrice: number; // Preço por 1000 tokens de saída
  provider: string;
}

// Configuração de preços dos modelos (pode ser movido para banco de dados)
const MODEL_PRICING: Record<string, ModelPricing> = {
  'gpt-4': {
    inputTokenPrice: 0.03,
    outputTokenPrice: 0.06,
    provider: 'openai',
  },
  'gpt-4-turbo': {
    inputTokenPrice: 0.01,
    outputTokenPrice: 0.03,
    provider: 'openai',
  },
  'gpt-3.5-turbo': {
    inputTokenPrice: 0.0015,
    outputTokenPrice: 0.002,
    provider: 'openai',
  },
  'claude-3-opus': {
    inputTokenPrice: 0.015,
    outputTokenPrice: 0.075,
    provider: 'anthropic',
  },
  'claude-3-sonnet': {
    inputTokenPrice: 0.003,
    outputTokenPrice: 0.015,
    provider: 'anthropic',
  },
  'claude-3-haiku': {
    inputTokenPrice: 0.00025,
    outputTokenPrice: 0.00125,
    provider: 'anthropic',
  },
  // Adicione outros modelos conforme necessário
};

@Injectable()
export class TokenUsageService {
  private readonly logger = new Logger(TokenUsageService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Calcula aproximadamente o número de tokens em um texto
   * Esta é uma implementação simplificada. Para maior precisão,
   * use bibliotecas específicas como tiktoken para OpenAI
   */
  calculateTokens(text: string, model?: string): number {
    if (!text) return 0;

    // Estimativa simples: ~4 caracteres por token para modelos GPT
    // Para Claude e outros modelos, a proporção pode ser diferente
    let tokensPerChar = 0.25; // 4 chars per token

    if (model?.includes('claude')) {
      tokensPerChar = 0.2; // Claude pode ter tokens ligeiramente diferentes
    }

    return Math.ceil(text.length * tokensPerChar);
  }

  /**
   * Calcula o custo estimado baseado no modelo e tokens usados
   */
  calculateCost(
    inputTokens: number,
    outputTokens: number,
    model: string,
  ): number {
    const pricing = MODEL_PRICING[model];
    if (!pricing) {
      this.logger.warn(`🟡 Modelo ${model} não encontrado na tabela de preços`);
      return 0;
    }

    const inputCost = (inputTokens / 1000) * pricing.inputTokenPrice;
    const outputCost = (outputTokens / 1000) * pricing.outputTokenPrice;

    return inputCost + outputCost;
  }

  /**
   * Registra o uso de tokens no banco de dados
   */
  async recordTokenUsage({
    workspaceId,
    userId,
    agentId,
    threadId,
    dialogId,
    inputTokens,
    outputTokens,
    model,
    provider,
    metadata = {},
  }: {
    workspaceId: string;
    userId: string;
    agentId: string;
    threadId?: string;
    dialogId?: string;
    inputTokens: number;
    outputTokens: number;
    model?: string;
    provider?: string;
    metadata?: any;
  }) {
    try {
      const totalTokens = inputTokens + outputTokens;
      const estimatedCost = model
        ? this.calculateCost(inputTokens, outputTokens, model)
        : 0;

      const tokenUsage = await this.prisma.tokenUsage.create({
        data: {
          workspaceId,
          userId,
          agentId,
          threadId,
          dialogId,
          inputTokens,
          outputTokens,
          totalTokens,
          estimatedCost,
          model,
          provider,
          metadata,
          usageDate: new Date(),
        },
      });

      this.logger.log(`💰 Token usage registrado`, {
        id: tokenUsage.id,
        workspaceId,
        userId,
        agentId,
        inputTokens,
        outputTokens,
        totalTokens,
        estimatedCost,
        model,
      });

      // Atualizar agregações em background
      this.updateAggregations(workspaceId, userId, agentId).catch((error) => {
        this.logger.error('❌ Erro ao atualizar agregações:', error);
      });

      return tokenUsage;
    } catch (error) {
      this.logger.error('❌ Erro ao registrar uso de tokens:', error);
      throw error;
    }
  }

  /**
   * Verifica se o usuário/workspace atingiu algum limite
   */
  async checkUsageLimits(
    workspaceId: string,
    userId: string,
    requestTokens: number = 0,
  ): Promise<{
    allowed: boolean;
    reason?: string;
    currentUsage?: any;
    limits?: any;
  }> {
    try {
      // Buscar subscription e limites do workspace
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: workspaceId },
        include: {
          subscription: {
            include: {
              price: {
                include: {
                  product: {
                    include: {
                      planLimits: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!workspace?.subscription?.price?.product?.planLimits) {
        // Sem limites definidos, permitir
        return { allowed: true };
      }

      const limits = workspace.subscription.price.product.planLimits;
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      );

      // Verificar limite mensal
      if (limits.monthlyTokenLimit) {
        const monthlyUsage = await this.getUsageAggregation(
          workspaceId,
          'monthly',
          startOfMonth,
        );

        if (
          monthlyUsage.totalTokens + requestTokens >
          limits.monthlyTokenLimit
        ) {
          await this.createUsageLimitAlert(
            workspaceId,
            userId,
            'monthly_tokens',
            monthlyUsage.totalTokens,
            limits.monthlyTokenLimit,
          );

          return {
            allowed: false,
            reason: 'Limite mensal de tokens atingido',
            currentUsage: monthlyUsage,
            limits,
          };
        }
      }

      // Verificar limite diário
      if (limits.dailyTokenLimit) {
        const dailyUsage = await this.getUsageAggregation(
          workspaceId,
          'daily',
          startOfDay,
        );

        if (dailyUsage.totalTokens + requestTokens > limits.dailyTokenLimit) {
          await this.createUsageLimitAlert(
            workspaceId,
            userId,
            'daily_tokens',
            dailyUsage.totalTokens,
            limits.dailyTokenLimit,
          );

          return {
            allowed: false,
            reason: 'Limite diário de tokens atingido',
            currentUsage: dailyUsage,
            limits,
          };
        }
      }

      // Verificar limite por requisição
      if (
        limits.maxTokensPerRequest &&
        requestTokens > limits.maxTokensPerRequest
      ) {
        return {
          allowed: false,
          reason: 'Limite de tokens por requisição atingido',
          limits,
        };
      }

      return { allowed: true, limits };
    } catch (error) {
      this.logger.error('❌ Erro ao verificar limites:', error);
      // Em caso de erro, permitir (fail-safe)
      return { allowed: true };
    }
  }

  /**
   * Busca ou cria agregação de uso
   */
  private async getUsageAggregation(
    workspaceId: string,
    period: 'daily' | 'monthly',
    periodStart: Date,
  ) {
    const periodEnd = new Date(periodStart);
    if (period === 'daily') {
      periodEnd.setDate(periodEnd.getDate() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    let aggregation = await this.prisma.tokenUsageAggregation.findFirst({
      where: {
        workspaceId,
        period,
        periodStart,
      },
    });

    if (!aggregation) {
      // Calcular agregação do zero
      const usage = await this.prisma.tokenUsage.aggregate({
        where: {
          workspaceId,
          usageDate: {
            gte: periodStart,
            lt: periodEnd,
          },
        },
        _sum: {
          totalTokens: true,
          inputTokens: true,
          outputTokens: true,
          estimatedCost: true,
        },
        _count: true,
      });

      aggregation = await this.prisma.tokenUsageAggregation.create({
        data: {
          workspaceId,
          period,
          periodStart,
          periodEnd,
          totalTokens: usage._sum.totalTokens || 0,
          totalInputTokens: usage._sum.inputTokens || 0,
          totalOutputTokens: usage._sum.outputTokens || 0,
          totalCost: usage._sum.estimatedCost || 0,
          requestCount: usage._count || 0,
        },
      });
    }

    return aggregation;
  }

  /**
   * Atualiza agregações de uso
   */
  private async updateAggregations(
    workspaceId: string,
    userId: string,
    agentId: string,
  ) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    // Atualizar agregação mensal do workspace
    await this.updateSingleAggregation(workspaceId, 'monthly', startOfMonth);

    // Atualizar agregação diária do workspace
    await this.updateSingleAggregation(workspaceId, 'daily', startOfDay);

    // Atualizar agregação mensal do usuário
    await this.updateSingleAggregation(
      workspaceId,
      'monthly',
      startOfMonth,
      userId,
    );

    // Atualizar agregação mensal do agente
    await this.updateSingleAggregation(
      workspaceId,
      'monthly',
      startOfMonth,
      undefined,
      agentId,
    );
  }

  private async updateSingleAggregation(
    workspaceId: string,
    period: 'daily' | 'monthly',
    periodStart: Date,
    userId?: string,
    agentId?: string,
  ) {
    const periodEnd = new Date(periodStart);
    if (period === 'daily') {
      periodEnd.setDate(periodEnd.getDate() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    const whereClause: any = {
      workspaceId,
      usageDate: {
        gte: periodStart,
        lt: periodEnd,
      },
    };

    if (userId) whereClause.userId = userId;
    if (agentId) whereClause.agentId = agentId;

    const usage = await this.prisma.tokenUsage.aggregate({
      where: whereClause,
      _sum: {
        totalTokens: true,
        inputTokens: true,
        outputTokens: true,
        estimatedCost: true,
      },
      _count: true,
    });

    // Construir a condição where baseada nos parâmetros fornecidos
    const whereCondition: any = {
      workspaceId,
      period,
      periodStart,
    };

    if (userId) {
      whereCondition.userId = userId;
    } else {
      whereCondition.userId = null;
    }

    if (agentId) {
      whereCondition.agentId = agentId;
    } else {
      whereCondition.agentId = null;
    }

    // Buscar agregação existente
    const existingAggregation =
      await this.prisma.tokenUsageAggregation.findFirst({
        where: whereCondition,
      });

    if (existingAggregation) {
      // Atualizar agregação existente
      await this.prisma.tokenUsageAggregation.update({
        where: { id: existingAggregation.id },
        data: {
          totalTokens: usage._sum.totalTokens || 0,
          totalInputTokens: usage._sum.inputTokens || 0,
          totalOutputTokens: usage._sum.outputTokens || 0,
          totalCost: usage._sum.estimatedCost || 0,
          requestCount: usage._count || 0,
          updatedAt: new Date(),
        },
      });
    } else {
      // Criar nova agregação
      await this.prisma.tokenUsageAggregation.create({
        data: {
          workspaceId,
          userId: userId || null,
          agentId: agentId || null,
          period,
          periodStart,
          periodEnd,
          totalTokens: usage._sum.totalTokens || 0,
          totalInputTokens: usage._sum.inputTokens || 0,
          totalOutputTokens: usage._sum.outputTokens || 0,
          totalCost: usage._sum.estimatedCost || 0,
          requestCount: usage._count || 0,
        },
      });
    }
  }

  /**
   * Cria alerta de limite de uso
   */
  private async createUsageLimitAlert(
    workspaceId: string,
    userId: string,
    limitType: string,
    currentUsage: number,
    limitValue: number,
  ) {
    const usagePercentage = (currentUsage / limitValue) * 100;
    const status =
      usagePercentage >= 100 ? LimitStatus.EXCEEDED : LimitStatus.WARNING;

    const now = new Date();
    const periodStart = limitType.includes('monthly')
      ? new Date(now.getFullYear(), now.getMonth(), 1)
      : new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const periodEnd = new Date(periodStart);
    if (limitType.includes('monthly')) {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    } else {
      periodEnd.setDate(periodEnd.getDate() + 1);
    }

    // Buscar alerta existente ou criar novo
    const existingAlert = await this.prisma.usageLimitAlert.findFirst({
      where: {
        workspaceId,
        userId,
        limitType,
        periodStart,
      },
    });

    if (existingAlert) {
      await this.prisma.usageLimitAlert.update({
        where: { id: existingAlert.id },
        data: {
          currentUsage,
          usagePercentage,
          status,
          updatedAt: new Date(),
        },
      });
    } else {
      await this.prisma.usageLimitAlert.create({
        data: {
          workspaceId,
          userId,
          limitType,
          status,
          currentUsage,
          limitValue,
          usagePercentage,
          periodStart,
          periodEnd,
        },
      });
    }
  }

  /**
   * Busca relatório de uso por workspace
   */
  async getUsageReport(
    workspaceId: string,
    period: 'daily' | 'monthly' = 'monthly',
    startDate?: Date,
    endDate?: Date,
  ) {
    try {
      const now = new Date();
      const defaultStart =
        period === 'monthly'
          ? new Date(now.getFullYear(), now.getMonth(), 1)
          : new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const whereClause: any = {
        workspaceId,
        period,
      };

      if (startDate || endDate) {
        whereClause.periodStart = {};
        if (startDate) whereClause.periodStart.gte = startDate;
        if (endDate) whereClause.periodStart.lte = endDate;
      } else {
        whereClause.periodStart = defaultStart;
      }

      const aggregations = await this.prisma.tokenUsageAggregation.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          agent: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy: {
          periodStart: 'desc',
        },
      });

      // Buscar limites do plano
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: workspaceId },
        include: {
          subscription: {
            include: {
              price: {
                include: {
                  product: {
                    include: {
                      planLimits: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      return {
        aggregations,
        limits: workspace?.subscription?.price?.product?.planLimits || null,
        summary: {
          totalTokens: aggregations.reduce(
            (sum, agg) => sum + agg.totalTokens,
            0,
          ),
          totalCost: aggregations.reduce((sum, agg) => sum + agg.totalCost, 0),
          totalRequests: aggregations.reduce(
            (sum, agg) => sum + agg.requestCount,
            0,
          ),
        },
      };
    } catch (error) {
      this.logger.error(
        `❌ Erro ao buscar relatório de uso para workspace ${workspaceId}:`,
        error,
      );

      // Retornar dados vazios em caso de erro
      return {
        aggregations: [],
        limits: null,
        summary: {
          totalTokens: 0,
          totalCost: 0,
          totalRequests: 0,
        },
      };
    }
  }
}
