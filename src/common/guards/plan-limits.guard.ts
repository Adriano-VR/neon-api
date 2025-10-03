import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlanLimitsService } from '../services/plan-limits.service';
import { PlanAction } from '../types/plan-limits.types';
import { PlanLimitExceededException } from '../exceptions/plan-limit.exception';

export const PLAN_LIMIT_KEY = 'planLimit';
export const PLAN_LIMIT_ACTION_KEY = 'planLimitAction';
export const PLAN_LIMIT_QUANTITY_KEY = 'planLimitQuantity';

export interface PlanLimitMetadata {
  action: PlanAction;
  quantity?: number;
  field?: string; // Campo específico para extrair do body/params
}

@Injectable()
export class PlanLimitsGuard implements CanActivate {
  private readonly logger = new Logger(PlanLimitsGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly planLimitsService: PlanLimitsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const planLimitMetadata = this.reflector.get<PlanLimitMetadata>(
      PLAN_LIMIT_KEY,
      context.getHandler(),
    );

    if (!planLimitMetadata) {
      return true; // Sem verificação de limite
    }

    const request = context.switchToHttp().getRequest();
    const { action, quantity = 1, field } = planLimitMetadata;

    // Extrair workspaceId da requisição
    const workspaceId = this.extractWorkspaceId(request);
    if (!workspaceId) {
      this.logger.warn('⚠️ WorkspaceId não encontrado na requisição');
      return true; // Permitir se não conseguir identificar o workspace
    }

    // Extrair quantidade específica se o campo for especificado
    let actualQuantity = quantity;
    if (field) {
      const extractedQuantity = this.extractQuantityFromRequest(request, field);
      if (extractedQuantity !== undefined) {
        actualQuantity = extractedQuantity;
      }
    }

    this.logger.log(
      `🔒 Verificando limite para ação: ${action}, quantidade: ${actualQuantity}`,
    );

    try {
      // Verificar limites do plano
      const planCheck = await this.planLimitsService.checkPlanLimits(
        workspaceId,
        action,
        actualQuantity,
      );

      if (!planCheck.allowed) {
        this.logger.warn(
          `❌ Limite excedido para workspace: ${workspaceId}, ação: ${action}`,
        );
        throw new PlanLimitExceededException(planCheck);
      }

      this.logger.log(
        `✅ Limite permitido para workspace: ${workspaceId}, ação: ${action}`,
      );
      return true;
    } catch (error) {
      if (error instanceof PlanLimitExceededException) {
        throw error;
      }

      this.logger.error(`💥 Erro ao verificar limites: ${error.message}`);
      // Em caso de erro na verificação, permitir a ação (fail-safe)
      return true;
    }
  }

  /**
   * 🔍 Extrai workspaceId da requisição
   */
  private extractWorkspaceId(request: any): string | null {
    // Tentar extrair de diferentes locais da requisição
    const sources = [
      request.body?.workspaceId,
      request.params?.workspaceId,
      request.query?.workspaceId,
      request.user?.workspaceId, // Se estiver no contexto de autenticação
    ];

    for (const source of sources) {
      if (source && typeof source === 'string') {
        return source;
      }
    }

    return null;
  }

  /**
   * 📊 Extrai quantidade específica da requisição
   */
  private extractQuantityFromRequest(
    request: any,
    field: string,
  ): number | undefined {
    const sources = [
      request.body?.[field],
      request.params?.[field],
      request.query?.[field],
    ];

    for (const source of sources) {
      if (source !== undefined && source !== null) {
        const num = Number(source);
        if (!isNaN(num) && num > 0) {
          return num;
        }
      }
    }

    return undefined;
  }

  /**
   * 🔧 Método público para verificação manual
   */
  async check(workspaceId: string, action: PlanAction, quantity: number = 1) {
    return this.planLimitsService.checkPlanLimits(
      workspaceId,
      action,
      quantity,
    );
  }
}

/**
 * 🎯 Decorator para marcar rotas que precisam de verificação de limite
 */
export const RequirePlanLimit = (metadata: PlanLimitMetadata) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(PLAN_LIMIT_KEY, metadata, descriptor.value);
    return descriptor;
  };
};

/**
 * 🎯 Decorator para especificar a ação de limite
 */
export const PlanLimitAction = (action: PlanAction) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(PLAN_LIMIT_ACTION_KEY, action, descriptor.value);
    return descriptor;
  };
};

/**
 * 🎯 Decorator para especificar a quantidade
 */
export const PlanLimitQuantity = (quantity: number) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(PLAN_LIMIT_QUANTITY_KEY, quantity, descriptor.value);
    return descriptor;
  };
};
