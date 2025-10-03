import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { ExecutionContext } from '@nestjs/common';
import {
  PlanLimitsGuard,
  RequirePlanLimit,
} from '../src/common/guards/plan-limits.guard';
import { PlanLimitsService } from '../src/common/services/plan-limits.service';
import { PlanAction } from '../src/common/types/plan-limits.types';
import { PlanLimitExceededException } from '../src/common/exceptions/plan-limit.exception';

describe('PlanLimitsGuard', () => {
  let guard: PlanLimitsGuard;
  let planLimitsService: PlanLimitsService;
  let reflector: Reflector;

  const mockPlanLimitsService = {
    checkPlanLimits: jest.fn(),
  };

  const mockReflector = {
    get: jest.fn(),
  };

  const mockExecutionContext = {
    switchToHttp: () => ({
      getRequest: () => ({
        body: { workspaceId: 'workspace-123' },
        params: {},
        query: {},
        user: {},
      }),
    }),
    getHandler: () => ({}),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlanLimitsGuard,
        {
          provide: PlanLimitsService,
          useValue: mockPlanLimitsService,
        },
        {
          provide: Reflector,
          useValue: mockReflector,
        },
      ],
    }).compile();

    guard = module.get<PlanLimitsGuard>(PlanLimitsGuard);
    planLimitsService = module.get<PlanLimitsService>(PlanLimitsService);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('canActivate', () => {
    it('✅ deve permitir quando não há metadata de limite', async () => {
      mockReflector.get.mockReturnValue(null);

      const result = await guard.canActivate(
        mockExecutionContext as ExecutionContext,
      );

      expect(result).toBe(true);
      expect(mockPlanLimitsService.checkPlanLimits).not.toHaveBeenCalled();
    });

    it('✅ deve permitir quando workspaceId não é encontrado', async () => {
      mockReflector.get.mockReturnValue({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
      });

      const mockContext = {
        ...mockExecutionContext,
        switchToHttp: () => ({
          getRequest: () => ({
            body: {},
            params: {},
            query: {},
            user: {},
          }),
        }),
      };

      const result = await guard.canActivate(mockContext as ExecutionContext);

      expect(result).toBe(true);
      expect(mockPlanLimitsService.checkPlanLimits).not.toHaveBeenCalled();
    });

    it('✅ deve permitir quando verificação de limite é bem-sucedida', async () => {
      mockReflector.get.mockReturnValue({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
      });

      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: true,
        currentUsage: 3,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite permitido',
        upgradeRequired: false,
        workspaceId: 'workspace-123',
        currentPlan: 'Starter',
        usagePercentage: 60,
      });

      const result = await guard.canActivate(
        mockExecutionContext as ExecutionContext,
      );

      expect(result).toBe(true);
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );
    });

    it('❌ deve negar quando verificação de limite falha', async () => {
      mockReflector.get.mockReturnValue({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
      });

      const mockPlanCheck = {
        allowed: false,
        currentUsage: 5,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite de agentes atingido para este plano',
        upgradeRequired: true,
        suggestedPlan: 'Pro',
        errorCode: 'PLAN_LIMIT_EXCEEDED',
        workspaceId: 'workspace-123',
        currentPlan: 'Starter',
        usagePercentage: 100,
      };

      mockPlanLimitsService.checkPlanLimits.mockResolvedValue(mockPlanCheck);

      await expect(
        guard.canActivate(mockExecutionContext as ExecutionContext),
      ).rejects.toThrow(PlanLimitExceededException);

      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );
    });

    it('✅ deve permitir quando há erro na verificação (fail-safe)', async () => {
      mockReflector.get.mockReturnValue({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
      });

      mockPlanLimitsService.checkPlanLimits.mockRejectedValue(
        new Error('Erro de banco de dados'),
      );

      const result = await guard.canActivate(
        mockExecutionContext as ExecutionContext,
      );

      expect(result).toBe(true);
    });

    it('🔍 deve extrair workspaceId de diferentes locais da requisição', async () => {
      mockReflector.get.mockReturnValue({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
      });

      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: true,
        currentUsage: 3,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite permitido',
        upgradeRequired: false,
        workspaceId: 'workspace-123',
        currentPlan: 'Starter',
        usagePercentage: 60,
      });

      // Teste com workspaceId no body
      const contextWithBody = {
        ...mockExecutionContext,
        switchToHttp: () => ({
          getRequest: () => ({
            body: { workspaceId: 'workspace-body' },
            params: {},
            query: {},
            user: {},
          }),
        }),
      };

      await guard.canActivate(contextWithBody as ExecutionContext);
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-body',
        PlanAction.AGENT_CREATION,
        1,
      );

      // Teste com workspaceId nos params
      const contextWithParams = {
        ...mockExecutionContext,
        switchToHttp: () => ({
          getRequest: () => ({
            body: {},
            params: { workspaceId: 'workspace-params' },
            query: {},
            user: {},
          }),
        }),
      };

      await guard.canActivate(contextWithParams as ExecutionContext);
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-params',
        PlanAction.AGENT_CREATION,
        1,
      );

      // Teste com workspaceId na query
      const contextWithQuery = {
        ...mockExecutionContext,
        switchToHttp: () => ({
          getRequest: () => ({
            body: {},
            params: {},
            query: { workspaceId: 'workspace-query' },
            user: {},
          }),
        }),
      };

      await guard.canActivate(contextWithQuery as ExecutionContext);
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-query',
        PlanAction.AGENT_CREATION,
        1,
      );

      // Teste com workspaceId no user
      const contextWithUser = {
        ...mockExecutionContext,
        switchToHttp: () => ({
          getRequest: () => ({
            body: {},
            params: {},
            query: {},
            user: { workspaceId: 'workspace-user' },
          }),
        }),
      };

      await guard.canActivate(contextWithUser as ExecutionContext);
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-user',
        PlanAction.AGENT_CREATION,
        1,
      );
    });

    it('📊 deve extrair quantidade específica do campo especificado', async () => {
      mockReflector.get.mockReturnValue({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
        field: 'agentCount',
      });

      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: true,
        currentUsage: 3,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite permitido',
        upgradeRequired: false,
        workspaceId: 'workspace-123',
        currentPlan: 'Starter',
        usagePercentage: 60,
      });

      const contextWithQuantity = {
        ...mockExecutionContext,
        switchToHttp: () => ({
          getRequest: () => ({
            body: { workspaceId: 'workspace-123', agentCount: 3 },
            params: {},
            query: {},
            user: {},
          }),
        }),
      };

      await guard.canActivate(contextWithQuantity as ExecutionContext);

      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        3,
      );
    });
  });

  describe('check', () => {
    it('🔧 deve delegar verificação para o serviço', async () => {
      const mockPlanCheck = {
        allowed: true,
        currentUsage: 3,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite permitido',
        upgradeRequired: false,
        workspaceId: 'workspace-123',
        currentPlan: 'Starter',
        usagePercentage: 60,
      };

      mockPlanLimitsService.checkPlanLimits.mockResolvedValue(mockPlanCheck);

      const result = await guard.check(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );

      expect(result).toEqual(mockPlanCheck);
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );
    });
  });

  describe('Decorators', () => {
    it('🎯 deve aplicar metadata corretamente com RequirePlanLimit', () => {
      const target = {};
      const propertyKey = 'createAgent';
      const descriptor = { value: () => {} };

      RequirePlanLimit({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
        field: 'quantity',
      })(target, propertyKey, descriptor);

      // Verificar se a metadata foi aplicada
      const metadata = Reflect.getMetadata('planLimit', descriptor.value);
      expect(metadata).toEqual({
        action: PlanAction.AGENT_CREATION,
        quantity: 1,
        field: 'quantity',
      });
    });
  });
});
