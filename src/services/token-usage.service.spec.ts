import { Test, TestingModule } from '@nestjs/testing';
import { TokenUsageService } from './token-usage.service';
import { PrismaService } from '../prisma/prisma.service';

// Mock do PrismaService
const mockPrismaService = {
  tokenUsage: {
    create: jest.fn(),
    aggregate: jest.fn(),
  },
  tokenUsageAggregation: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
  workspace: {
    findUnique: jest.fn(),
  },
  usageLimitAlert: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};

describe('TokenUsageService', () => {
  let service: TokenUsageService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenUsageService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<TokenUsageService>(TokenUsageService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateTokens', () => {
    it('deve calcular tokens corretamente para texto simples', () => {
      const text = 'Hello world, this is a test message';
      const tokens = service.calculateTokens(text);

      // Estimativa: ~4 caracteres por token
      const expectedTokens = Math.ceil(text.length * 0.25);
      expect(tokens).toBe(expectedTokens);
    });

    it('deve retornar 0 para texto vazio', () => {
      expect(service.calculateTokens('')).toBe(0);
      expect(service.calculateTokens(null as any)).toBe(0);
      expect(service.calculateTokens(undefined as any)).toBe(0);
    });

    it('deve ajustar cálculo para modelos Claude', () => {
      const text = 'Hello world';
      const gptTokens = service.calculateTokens(text, 'gpt-4');
      const claudeTokens = service.calculateTokens(text, 'claude-3-opus');

      // Claude deve ter ligeiramente menos tokens por caractere
      expect(claudeTokens).toBeLessThanOrEqual(gptTokens);
    });
  });

  describe('calculateCost', () => {
    it('deve calcular custo corretamente para GPT-4', () => {
      const inputTokens = 1000;
      const outputTokens = 500;
      const model = 'gpt-4';

      const cost = service.calculateCost(inputTokens, outputTokens, model);

      // GPT-4: $0.03 input, $0.06 output por 1000 tokens
      const expectedCost = (1000 / 1000) * 0.03 + (500 / 1000) * 0.06;
      expect(cost).toBe(expectedCost);
    });

    it('deve retornar 0 para modelo desconhecido', () => {
      const cost = service.calculateCost(1000, 500, 'unknown-model');
      expect(cost).toBe(0);
    });
  });

  describe('recordTokenUsage', () => {
    it('deve registrar uso de tokens corretamente', async () => {
      const mockTokenUsage = {
        id: 'token-usage-1',
        workspaceId: 'workspace-1',
        userId: 'user-1',
        agentId: 'agent-1',
        inputTokens: 100,
        outputTokens: 50,
        totalTokens: 150,
      };

      mockPrismaService.tokenUsage.create.mockResolvedValue(mockTokenUsage);
      mockPrismaService.tokenUsage.aggregate.mockResolvedValue({
        _sum: {
          totalTokens: 0,
          inputTokens: 0,
          outputTokens: 0,
          estimatedCost: 0,
        },
        _count: 0,
      });
      mockPrismaService.tokenUsageAggregation.findFirst.mockResolvedValue(null);
      mockPrismaService.tokenUsageAggregation.create.mockResolvedValue({});

      const result = await service.recordTokenUsage({
        workspaceId: 'workspace-1',
        userId: 'user-1',
        agentId: 'agent-1',
        inputTokens: 100,
        outputTokens: 50,
        model: 'gpt-4',
        provider: 'openai',
      });

      expect(result).toEqual(mockTokenUsage);
      expect(mockPrismaService.tokenUsage.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          workspaceId: 'workspace-1',
          userId: 'user-1',
          agentId: 'agent-1',
          inputTokens: 100,
          outputTokens: 50,
          totalTokens: 150,
          model: 'gpt-4',
          provider: 'openai',
        }),
      });
    });
  });

  describe('checkUsageLimits', () => {
    it('deve permitir quando não há limites configurados', async () => {
      mockPrismaService.workspace.findUnique.mockResolvedValue({
        id: 'workspace-1',
        subscription: null,
      });

      const result = await service.checkUsageLimits('workspace-1', 'user-1');

      expect(result.allowed).toBe(true);
      expect(result.reason).toBeUndefined();
    });

    it('deve bloquear quando limite mensal é atingido', async () => {
      const mockWorkspace = {
        id: 'workspace-1',
        subscription: {
          price: {
            product: {
              planLimits: {
                monthlyTokenLimit: 10000,
              },
            },
          },
        },
      };

      const mockAggregation = {
        totalTokens: 9500,
      };

      mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);
      mockPrismaService.tokenUsageAggregation.findFirst.mockResolvedValue(
        mockAggregation,
      );
      mockPrismaService.usageLimitAlert.findFirst.mockResolvedValue(null);
      mockPrismaService.usageLimitAlert.create.mockResolvedValue({});

      const result = await service.checkUsageLimits(
        'workspace-1',
        'user-1',
        600,
      );

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('Limite mensal');
    });

    it('deve permitir quando dentro dos limites', async () => {
      const mockWorkspace = {
        id: 'workspace-1',
        subscription: {
          price: {
            product: {
              planLimits: {
                monthlyTokenLimit: 10000,
                dailyTokenLimit: 1000,
              },
            },
          },
        },
      };

      const mockMonthlyAggregation = { totalTokens: 5000 };
      const mockDailyAggregation = { totalTokens: 200 };

      mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);
      mockPrismaService.tokenUsageAggregation.findFirst
        .mockResolvedValueOnce(mockMonthlyAggregation)
        .mockResolvedValueOnce(mockDailyAggregation);

      const result = await service.checkUsageLimits(
        'workspace-1',
        'user-1',
        100,
      );

      expect(result.allowed).toBe(true);
    });
  });

  describe('getUsageReport', () => {
    it('deve retornar relatório de uso corretamente', async () => {
      const mockAggregations = [
        {
          id: 'agg-1',
          workspaceId: 'workspace-1',
          totalTokens: 1000,
          totalCost: 0.05,
          requestCount: 10,
          user: { id: 'user-1', name: 'Test User', email: 'test@test.com' },
          agent: null,
        },
      ];

      const mockWorkspace = {
        subscription: {
          price: {
            product: {
              planLimits: {
                monthlyTokenLimit: 10000,
              },
            },
          },
        },
      };

      mockPrismaService.tokenUsageAggregation.findMany.mockResolvedValue(
        mockAggregations,
      );
      mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);

      const result = await service.getUsageReport('workspace-1', 'monthly');

      expect(result.aggregations).toEqual(mockAggregations);
      expect(result.limits).toEqual(
        mockWorkspace.subscription.price.product.planLimits,
      );
      expect(result.summary.totalTokens).toBe(1000);
      expect(result.summary.totalCost).toBe(0.05);
      expect(result.summary.totalRequests).toBe(10);
    });
  });
});
