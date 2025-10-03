import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { AgentService } from '../src/api/agent/agent.service';
import { PlanLimitsService } from '../src/common/services/plan-limits.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { PlanAction } from '../src/common/types/plan-limits.types';

describe('AgentService - Plan Limits', () => {
  let agentService: AgentService;
  let planLimitsService: PlanLimitsService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    profile: {
      findUnique: jest.fn(),
    },
    workspace: {
      findUnique: jest.fn(),
    },
    workspaceMember: {
      findFirst: jest.fn(),
    },
    agent: {
      count: jest.fn(),
    },
  };

  const mockPlanLimitsService = {
    checkPlanLimits: jest.fn(),
  };

  const mockAgentRepository = {
    makeSlug: jest.fn(),
    findBySlug: jest.fn(),
    create: jest.fn(),
  };

  const mockQueryParserService = {
    parseQuery: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AgentService,
        {
          provide: 'GenericRepositoryMethod<Agent>',
          useValue: mockAgentRepository,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: PlanLimitsService,
          useValue: mockPlanLimitsService,
        },
        {
          provide: 'QueryParserService',
          useValue: mockQueryParserService,
        },
      ],
    }).compile();

    agentService = module.get<AgentService>(AgentService);
    planLimitsService = module.get<PlanLimitsService>(PlanLimitsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const mockCreateAgentDto = {
      name: 'Test Agent',
      instructions: 'Test instructions',
      modelId: 'model-123',
      workspaceId: 'workspace-123',
    };

    const mockCurrentUserId = 'user-123';

    beforeEach(() => {
      // Mock básico para validações de workspace
      mockPrismaService.profile.findUnique.mockResolvedValue({
        id: mockCurrentUserId,
        workspaceSelectedId: 'workspace-123',
      });

      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: 'workspace-123',
      });

      mockPrismaService.workspaceMember.findFirst.mockResolvedValue({
        id: 'membership-123',
      });

      mockAgentRepository.makeSlug.mockReturnValue('test-agent');
      mockAgentRepository.findBySlug.mockResolvedValue(null);
      mockAgentRepository.create.mockResolvedValue({
        id: 'agent-123',
        ...mockCreateAgentDto,
      });
    });

    it('deve permitir criação de agente quando limite não é excedido', async () => {
      // Arrange
      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: true,
        currentUsage: 2,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite permitido',
        upgradeRequired: false,
        workspaceId: 'workspace-123',
        currentPlan: 'Free',
        usagePercentage: 40,
      });

      // Act
      const result = await agentService.create(mockCreateAgentDto, mockCurrentUserId);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe('agent-123');
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );
    });

    it('deve bloquear criação de agente quando limite é excedido', async () => {
      // Arrange
      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: false,
        currentUsage: 3,
        limit: 3,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite de agentes atingido para este plano',
        upgradeRequired: true,
        suggestedPlan: 'Plus',
        workspaceId: 'workspace-123',
        currentPlan: 'Free',
        usagePercentage: 100,
      });

      // Act & Assert
      await expect(
        agentService.create(mockCreateAgentDto, mockCurrentUserId),
      ).rejects.toThrow(ConflictException);

      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );
    });

    it('deve incluir mensagem de upgrade quando limite é excedido', async () => {
      // Arrange
      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: false,
        currentUsage: 3,
        limit: 3,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite de agentes atingido para este plano',
        upgradeRequired: true,
        suggestedPlan: 'Plus',
        workspaceId: 'workspace-123',
        currentPlan: 'Free',
        usagePercentage: 100,
      });

      // Act & Assert
      try {
        await agentService.create(mockCreateAgentDto, mockCurrentUserId);
      } catch (error) {
        expect(error).toBeInstanceOf(ConflictException);
        expect(error.message).toContain('Limite de agentes atingido para este plano');
        expect(error.message).toContain('3/3 agentes');
        expect(error.message).toContain('Considere fazer upgrade para o plano Plus');
      }
    });

    it('deve permitir criação quando verificação de limites falha (fail-safe)', async () => {
      // Arrange
      mockPlanLimitsService.checkPlanLimits.mockRejectedValue(
        new Error('Erro na verificação de limites'),
      );

      // Act
      const result = await agentService.create(mockCreateAgentDto, mockCurrentUserId);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe('agent-123');
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );
    });

    it('deve usar workspaceId do DTO quando fornecido', async () => {
      // Arrange
      const customWorkspaceId = 'custom-workspace-123';
      const dtoWithWorkspace = {
        ...mockCreateAgentDto,
        workspaceId: customWorkspaceId,
      };

      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: customWorkspaceId,
      });

      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: true,
        currentUsage: 1,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite permitido',
        upgradeRequired: false,
        workspaceId: customWorkspaceId,
        currentPlan: 'Free',
        usagePercentage: 20,
      });

      // Act
      await agentService.create(dtoWithWorkspace, mockCurrentUserId);

      // Assert
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        customWorkspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );
    });

    it('deve usar workspaceId do usuário quando não fornecido no DTO', async () => {
      // Arrange
      const dtoWithoutWorkspace = {
        ...mockCreateAgentDto,
        workspaceId: undefined,
      };

      mockPlanLimitsService.checkPlanLimits.mockResolvedValue({
        allowed: true,
        currentUsage: 1,
        limit: 5,
        action: PlanAction.AGENT_CREATION,
        message: 'Limite permitido',
        upgradeRequired: false,
        workspaceId: 'workspace-123',
        currentPlan: 'Free',
        usagePercentage: 20,
      });

      // Act
      await agentService.create(dtoWithoutWorkspace, mockCurrentUserId);

      // Assert
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        'workspace-123',
        PlanAction.AGENT_CREATION,
        1,
      );
    });
  });
});

describe('PlanLimitsService - Agent Limits', () => {
  let planLimitsService: PlanLimitsService;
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
    flow: {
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

    planLimitsService = module.get<PlanLimitsService>(PlanLimitsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('checkPlanLimits - AGENT_CREATION', () => {
    const workspaceId = 'workspace-123';

    beforeEach(() => {
      mockPrismaService.agent.count.mockResolvedValue(2);
      mockPrismaService.squad.count.mockResolvedValue(1);
      mockPrismaService.contact.count.mockResolvedValue(50);
      mockPrismaService.flow.count.mockResolvedValue(1);
    });

    it('deve permitir criação de agente no plano Free (limite: 3)', async () => {
      // Arrange
      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: workspaceId,
        name: 'Test Workspace',
        subscription: {
          status: 'ACTIVE',
          currentPeriodEnd: new Date(),
          price: {
            product: {
              name: 'Free',
              slug: 'free',
            },
          },
        },
      });

      // Act
      const result = await planLimitsService.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      // Assert
      expect(result.allowed).toBe(true);
      expect(result.currentUsage).toBe(2);
      expect(result.limit).toBe(3);
      expect(result.currentPlan).toBe('Free');
      expect(result.usagePercentage).toBe(100); // 3/3 = 100%
    });

    it('deve bloquear criação de agente no plano Free quando limite é excedido', async () => {
      // Arrange
      mockPrismaService.agent.count.mockResolvedValue(3); // Já no limite
      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: workspaceId,
        name: 'Test Workspace',
        subscription: {
          status: 'ACTIVE',
          currentPeriodEnd: new Date(),
          price: {
            product: {
              name: 'Free',
              slug: 'free',
            },
          },
        },
      });

      // Act
      const result = await planLimitsService.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      // Assert
      expect(result.allowed).toBe(false);
      expect(result.currentUsage).toBe(3);
      expect(result.limit).toBe(3);
      expect(result.upgradeRequired).toBe(true);
      expect(result.suggestedPlan).toBe('Plus');
      expect(result.usagePercentage).toBe(133); // 4/3 = 133%
    });

    it('deve permitir criação de agente no plano Plus (limite: 7)', async () => {
      // Arrange
      mockPrismaService.agent.count.mockResolvedValue(5);
      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: workspaceId,
        name: 'Test Workspace',
        subscription: {
          status: 'ACTIVE',
          currentPeriodEnd: new Date(),
          price: {
            product: {
              name: 'Plus',
              slug: 'plus',
            },
          },
        },
      });

      // Act
      const result = await planLimitsService.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      // Assert
      expect(result.allowed).toBe(true);
      expect(result.currentUsage).toBe(5);
      expect(result.limit).toBe(7);
      expect(result.currentPlan).toBe('Plus');
      expect(result.usagePercentage).toBe(86); // 6/7 = 86%
    });

    it('deve permitir criação ilimitada no plano Pro', async () => {
      // Arrange
      mockPrismaService.agent.count.mockResolvedValue(100);
      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: workspaceId,
        name: 'Test Workspace',
        subscription: {
          status: 'ACTIVE',
          currentPeriodEnd: new Date(),
          price: {
            product: {
              name: 'Pro',
              slug: 'pro',
            },
          },
        },
      });

      // Act
      const result = await planLimitsService.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      // Assert
      expect(result.allowed).toBe(true);
      expect(result.currentUsage).toBe(100);
      expect(result.limit).toBe(-1); // Ilimitado
      expect(result.currentPlan).toBe('Pro');
      expect(result.usagePercentage).toBe(0); // Ilimitado = 0%
    });

    it('deve usar plano padrão Free quando workspace não tem subscription', async () => {
      // Arrange
      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: workspaceId,
        name: 'Test Workspace',
        subscription: null,
      });

      // Act
      const result = await planLimitsService.checkPlanLimits(
        workspaceId,
        PlanAction.AGENT_CREATION,
        1,
      );

      // Assert
      expect(result.allowed).toBe(true);
      expect(result.currentPlan).toBe('Free');
      expect(result.limit).toBe(3);
    });
  });
});
