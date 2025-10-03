import { Test, TestingModule } from '@nestjs/testing';
import { PlanLimitsService } from '../src/common/services/plan-limits.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { PlanAction } from '../src/common/types/plan-limits.types';

describe('PlanLimitsService', () => {
  let service: PlanLimitsService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    workspace: {
      findUnique: jest.fn(),
    },
    agent: {
      count: jest.fn(),
    },
    squad: {
      count: jest.fn(),
    },
    contact: {
      count: jest.fn(),
    },
    integration: {
      count: jest.fn(),
    },
    flow: {
      count: jest.fn(),
    },
    board: {
      count: jest.fn(),
    },
    webchat: {
      count: jest.fn(),
    },
    model: {
      count: jest.fn(),
    },
    creditPackage: {
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlanLimitsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<PlanLimitsService>(PlanLimitsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('checkPlanLimits', () => {
    const workspaceId = 'workspace-123';
    const mockWorkspace = {
      id: workspaceId,
      name: 'Test Workspace',
      planName: 'Starter',
      billingSubscription: {
        status: 'ACTIVE',
        currentPeriodEnd: new Date(),
      },
    };

    const mockUsage = {
      agents: 3,
      squads: 2,
      contacts: 500,
      apiCalls: 5000,
      storage: 5 * 1024 * 1024 * 1024, // 5GB
      integrations: 1,
      flows: 2,
      boards: 1,
      webchat: 0,
      modelsWithOwnKeys: 0,
      creditPackages: 0,
      flowSteps: 20,
      agentsPerSquad: 2,
    };

    beforeEach(() => {
      mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);

      // Mock das contagens
      mockPrismaService.agent.count.mockResolvedValue(mockUsage.agents);
      mockPrismaService.squad.count.mockResolvedValue(mockUsage.squads);
      mockPrismaService.contact.count.mockResolvedValue(mockUsage.contacts);
      mockPrismaService.integration.count.mockResolvedValue(
        mockUsage.integrations,
      );
      mockPrismaService.flow.count.mockResolvedValue(mockUsage.flows);
      mockPrismaService.board.count.mockResolvedValue(mockUsage.boards);
      mockPrismaService.webchat.count.mockResolvedValue(mockUsage.webchat);
      mockPrismaService.model.count.mockResolvedValue(
        mockUsage.modelsWithOwnKeys,
      );
      mockPrismaService.creditPackage.count.mockResolvedValue(
        mockUsage.creditPackages,
      );
    });

    it('✅ deve permitir criação de agente quando dentro do limite', async () => {
      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      expect(result.allowed).toBe(true);
      expect(result.action).toBe(PlanAction.AGENT_CREATION);
      expect(result.currentUsage).toBe(3);
      expect(result.limit).toBe(5);
      expect(result.upgradeRequired).toBe(false);
    });

    it('❌ deve negar criação de agente quando limite excedido', async () => {
      // Mock para workspace com 5 agentes (limite do Starter)
      mockPrismaService.agent.count.mockResolvedValue(5);

      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      expect(result.allowed).toBe(false);
      expect(result.upgradeRequired).toBe(true);
      expect(result.suggestedPlan).toBe('Pro');
      expect(result.message).toContain('Limite de agentes atingido');
    });

    it('✅ deve permitir criação de squad quando dentro do limite', async () => {
      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.SQUAD_CREATION,
        1,
      );

      expect(result.allowed).toBe(true);
      expect(result.action).toBe(PlanAction.SQUAD_CREATION);
      expect(result.currentUsage).toBe(2);
      expect(result.limit).toBe(3);
    });

    it('❌ deve negar criação de squad quando limite excedido', async () => {
      // Mock para workspace com 3 squads (limite do Starter)
      mockPrismaService.squad.count.mockResolvedValue(3);

      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.SQUAD_CREATION,
        1,
      );

      expect(result.allowed).toBe(false);
      expect(result.upgradeRequired).toBe(true);
    });

    it('✅ deve permitir importação de contatos quando dentro do limite', async () => {
      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.CONTACT_IMPORT,
        100,
      );

      expect(result.allowed).toBe(true);
      expect(result.currentUsage).toBe(500);
      expect(result.limit).toBe(1000);
    });

    it('❌ deve negar importação de contatos quando limite excedido', async () => {
      // Mock para workspace com 900 contatos
      mockPrismaService.contact.count.mockResolvedValue(900);

      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.CONTACT_IMPORT,
        200,
      );

      expect(result.allowed).toBe(false);
      expect(result.upgradeRequired).toBe(true);
    });

    it('✅ deve permitir criação de agente em lote quando dentro do limite', async () => {
      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        2,
      );

      expect(result.allowed).toBe(true);
      expect(result.currentUsage).toBe(3);
      expect(result.limit).toBe(5);
    });

    it('❌ deve negar criação de agente em lote quando limite excedido', async () => {
      // Mock para workspace com 4 agentes
      mockPrismaService.agent.count.mockResolvedValue(4);

      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        2,
      );

      expect(result.allowed).toBe(false);
      expect(result.upgradeRequired).toBe(true);
    });

    it('✅ deve permitir ações ilimitadas para plano Enterprise', async () => {
      // Mock para workspace Enterprise
      mockPrismaService.workspace.findUnique.mockResolvedValue({
        ...mockWorkspace,
        planName: 'Enterprise',
      });

      const result = await service.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1000,
      );

      expect(result.allowed).toBe(true);
      expect(result.limit).toBe(-1); // Ilimitado
    });

    it('❌ deve lançar erro para workspace não encontrado', async () => {
      mockPrismaService.workspace.findUnique.mockResolvedValue(null);

      await expect(
        service.checkPlanLimits(workspaceId, PlanAction.AGENT_CREATION),
      ).rejects.toThrow('Workspace não encontrado: workspace-123');
    });

    it('❌ deve lançar erro para ação não configurada', async () => {
      await expect(
        service.checkPlanLimits(workspaceId, 'INVALID_ACTION' as PlanAction),
      ).rejects.toThrow('Ação não configurada: INVALID_ACTION');
    });
  });

  describe('getUsageStats', () => {
    const workspaceId = 'workspace-123';
    const mockWorkspace = {
      id: workspaceId,
      name: 'Test Workspace',
      planName: 'Pro',
    };

    const mockUsage = {
      agents: 15,
      squads: 5,
      contacts: 5000,
      apiCalls: 50000,
      storage: 50 * 1024 * 1024 * 1024, // 50GB
      integrations: 3,
      flows: 10,
      boards: 5,
      webchat: 2,
      modelsWithOwnKeys: 1,
      creditPackages: 2,
      flowSteps: 100,
      agentsPerSquad: 3,
    };

    beforeEach(() => {
      mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);

      // Mock das contagens
      mockPrismaService.agent.count.mockResolvedValue(mockUsage.agents);
      mockPrismaService.squad.count.mockResolvedValue(mockUsage.squads);
      mockPrismaService.contact.count.mockResolvedValue(mockUsage.contacts);
      mockPrismaService.integration.count.mockResolvedValue(
        mockUsage.integrations,
      );
      mockPrismaService.flow.count.mockResolvedValue(mockUsage.flows);
      mockPrismaService.board.count.mockResolvedValue(mockUsage.boards);
      mockPrismaService.webchat.count.mockResolvedValue(mockUsage.webchat);
      mockPrismaService.model.count.mockResolvedValue(
        mockUsage.modelsWithOwnKeys,
      );
      mockPrismaService.creditPackage.count.mockResolvedValue(
        mockUsage.creditPackages,
      );
    });

    it('📊 deve retornar estatísticas de uso corretas', async () => {
      const stats = await service.getUsageStats(workspaceId);

      expect(stats.planName).toBe('Pro');
      expect(stats.usage).toEqual(mockUsage);
      expect(stats.limits.agents).toBe(25);
      expect(stats.limits.squads).toBe(10);
      expect(stats.usagePercentages.agents).toBe(60); // 15/25 * 100
      expect(stats.usagePercentages.squads).toBe(50); // 5/10 * 100
    });

    it('❌ deve lançar erro para workspace não encontrado', async () => {
      mockPrismaService.workspace.findUnique.mockResolvedValue(null);

      await expect(service.getUsageStats(workspaceId)).rejects.toThrow(
        'Workspace não encontrado: workspace-123',
      );
    });
  });

  describe('Limites dos planos', () => {
    it('🎯 deve ter limites corretos para plano Starter', () => {
      const service = new PlanLimitsService(mockPrismaService as any);

      // Acessar método privado via reflection ou criar método público para teste
      const limits = (service as any).getPlanLimits('Starter');

      expect(limits.agents).toBe(5);
      expect(limits.squads).toBe(3);
      expect(limits.contacts).toBe(1000);
      expect(limits.apiCalls).toBe(10000);
      expect(limits.storage).toBe(10 * 1024 * 1024 * 1024); // 10GB
    });

    it('🚀 deve ter limites corretos para plano Pro', () => {
      const service = new PlanLimitsService(mockPrismaService as any);

      const limits = (service as any).getPlanLimits('Pro');

      expect(limits.agents).toBe(25);
      expect(limits.squads).toBe(10);
      expect(limits.contacts).toBe(10000);
      expect(limits.apiCalls).toBe(100000);
      expect(limits.storage).toBe(100 * 1024 * 1024 * 1024); // 100GB
    });

    it('🏢 deve ter limites ilimitados para plano Enterprise', () => {
      const service = new PlanLimitsService(mockPrismaService as any);

      const limits = (service as any).getPlanLimits('Enterprise');

      expect(limits.agents).toBe(-1); // Ilimitado
      expect(limits.squads).toBe(-1);
      expect(limits.contacts).toBe(-1);
      expect(limits.apiCalls).toBe(-1);
    });

    it('🔄 deve sugerir plano correto para upgrade', () => {
      const service = new PlanLimitsService(mockPrismaService as any);

      const starterUpgrade = (service as any).getSuggestedPlan('Starter');
      const proUpgrade = (service as any).getSuggestedPlan('Pro');
      const enterpriseUpgrade = (service as any).getSuggestedPlan('Enterprise');

      expect(starterUpgrade).toBe('Pro');
      expect(proUpgrade).toBe('Enterprise');
      expect(enterpriseUpgrade).toBe('Enterprise');
    });
  });
});
