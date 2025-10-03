import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { SquadService } from './squad.service';
import { PlanLimitsService } from '../../common/services/plan-limits.service';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { CreateSquadDto } from './dto/create-squad.dto';
import { PlanAction } from '../../common/types/plan-limits.types';

describe('SquadService - Plan Limits', () => {
  let service: SquadService;
  let planLimitsService: PlanLimitsService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    workspaceMember: {
      findFirst: jest.fn(),
    },
    squad: {
      create: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockPlanLimitsService = {
    checkPlanLimits: jest.fn(),
  };

  const mockQueryParserService = {
    parseQuery: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SquadService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: PlanLimitsService,
          useValue: mockPlanLimitsService,
        },
        {
          provide: QueryParserService,
          useValue: mockQueryParserService,
        },
      ],
    }).compile();

    service = module.get<SquadService>(SquadService);
    planLimitsService = module.get<PlanLimitsService>(PlanLimitsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const mockUserId = 'user-123';
    const mockWorkspaceId = 'workspace-123';
    const mockCreateSquadDto: CreateSquadDto = {
      name: 'Test Squad',
      description: 'Test Description',
      workspaceId: mockWorkspaceId,
    };

    it('✅ Deve criar squad quando limite não for atingido', async () => {
      // Arrange
      const mockWorkspaceMember = {
        id: 'member-123',
        profileId: mockUserId,
        workspaceId: mockWorkspaceId,
        status: 'ACTIVE',
      };

      const mockPlanCheck = {
        allowed: true,
        currentUsage: 0,
        limit: 1,
        action: PlanAction.SQUAD_CREATION,
        message: 'Limite de squads atingido para este plano',
        upgradeRequired: false,
        workspaceId: mockWorkspaceId,
        currentPlan: 'Free',
        usagePercentage: 0,
      };

      const mockCreatedSquad = {
        id: 'squad-123',
        name: 'Test Squad',
        workspaceId: mockWorkspaceId,
        createdById: mockUserId,
        workspace: { id: mockWorkspaceId, name: 'Test Workspace' },
        createdBy: { id: mockUserId, name: 'Test User' },
        model: null,
        reasoningModel: null,
        agents: [],
      };

      mockPrismaService.workspaceMember.findFirst.mockResolvedValue(
        mockWorkspaceMember,
      );
      mockPlanLimitsService.checkPlanLimits.mockResolvedValue(mockPlanCheck);
      mockPrismaService.squad.create.mockResolvedValue(mockCreatedSquad);

      // Act
      const result = await service.create(mockCreateSquadDto, mockUserId);

      // Assert
      expect(mockPrismaService.workspaceMember.findFirst).toHaveBeenCalledWith({
        where: {
          profileId: mockUserId,
          workspaceId: mockWorkspaceId,
          status: 'ACTIVE',
        },
      });

      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalledWith(
        mockWorkspaceId,
        PlanAction.SQUAD_CREATION,
      );

      expect(mockPrismaService.squad.create).toHaveBeenCalledWith({
        data: {
          ...mockCreateSquadDto,
          createdById: mockUserId,
        },
        include: {
          workspace: true,
          createdBy: true,
          model: true,
          reasoningModel: true,
          agents: {
            include: {
              model: {
                include: {
                  provider: true,
                },
              },
              tags: true,
            },
          },
        },
      });

      expect(result).toEqual(mockCreatedSquad);
    });

    it('❌ Deve lançar BadRequestException quando limite for atingido', async () => {
      // Arrange
      const mockWorkspaceMember = {
        id: 'member-123',
        profileId: mockUserId,
        workspaceId: mockWorkspaceId,
        status: 'ACTIVE',
      };

      const mockPlanCheck = {
        allowed: false,
        currentUsage: 1,
        limit: 1,
        action: PlanAction.SQUAD_CREATION,
        message: 'Limite de squads atingido para este plano',
        upgradeRequired: true,
        suggestedPlan: 'Plus',
        errorCode: 'PLAN_LIMIT_EXCEEDED',
        workspaceId: mockWorkspaceId,
        currentPlan: 'Free',
        usagePercentage: 100,
      };

      mockPrismaService.workspaceMember.findFirst.mockResolvedValue(
        mockWorkspaceMember,
      );
      mockPlanLimitsService.checkPlanLimits.mockResolvedValue(mockPlanCheck);

      // Act & Assert
      await expect(
        service.create(mockCreateSquadDto, mockUserId),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.create(mockCreateSquadDto, mockUserId),
      ).rejects.toMatchObject({
        response: {
          message: 'Limite de squads atingido para este plano',
          errorCode: 'PLAN_LIMIT_EXCEEDED',
          currentUsage: 1,
          limit: 1,
          currentPlan: 'Free',
          suggestedPlan: 'Plus',
          usagePercentage: 100,
        },
      });

      expect(mockPrismaService.squad.create).not.toHaveBeenCalled();
    });

    it('❌ Deve lançar ForbiddenException quando usuário não tem acesso ao workspace', async () => {
      // Arrange
      mockPrismaService.workspaceMember.findFirst.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.create(mockCreateSquadDto, mockUserId),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        service.create(mockCreateSquadDto, mockUserId),
      ).rejects.toMatchObject({
        message: 'Você não tem acesso a este workspace',
      });

      expect(mockPlanLimitsService.checkPlanLimits).not.toHaveBeenCalled();
      expect(mockPrismaService.squad.create).not.toHaveBeenCalled();
    });

    it('🔒 Deve verificar limites antes de criar o squad', async () => {
      // Arrange
      const mockWorkspaceMember = {
        id: 'member-123',
        profileId: mockUserId,
        workspaceId: mockWorkspaceId,
        status: 'ACTIVE',
      };

      const mockPlanCheck = {
        allowed: true,
        currentUsage: 0,
        limit: 1,
        action: PlanAction.SQUAD_CREATION,
        message: 'Limite de squads atingido para este plano',
        upgradeRequired: false,
        workspaceId: mockWorkspaceId,
        currentPlan: 'Free',
        usagePercentage: 0,
      };

      const mockCreatedSquad = {
        id: 'squad-123',
        name: 'Test Squad',
        workspaceId: mockWorkspaceId,
        createdById: mockUserId,
      };

      mockPrismaService.workspaceMember.findFirst.mockResolvedValue(
        mockWorkspaceMember,
      );
      mockPlanLimitsService.checkPlanLimits.mockResolvedValue(mockPlanCheck);
      mockPrismaService.squad.create.mockResolvedValue(mockCreatedSquad);

      // Act
      await service.create(mockCreateSquadDto, mockUserId);

      // Assert - Verificar se todas as chamadas foram feitas
      expect(mockPrismaService.workspaceMember.findFirst).toHaveBeenCalled();
      expect(mockPlanLimitsService.checkPlanLimits).toHaveBeenCalled();
      expect(mockPrismaService.squad.create).toHaveBeenCalled();
    });

    it('📊 Deve logar informações detalhadas quando limite for atingido', async () => {
      // Arrange
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      const mockWorkspaceMember = {
        id: 'member-123',
        profileId: mockUserId,
        workspaceId: mockWorkspaceId,
        status: 'ACTIVE',
      };

      const mockPlanCheck = {
        allowed: false,
        currentUsage: 1,
        limit: 1,
        action: PlanAction.SQUAD_CREATION,
        message: 'Limite de squads atingido para este plano',
        upgradeRequired: true,
        suggestedPlan: 'Plus',
        errorCode: 'PLAN_LIMIT_EXCEEDED',
        workspaceId: mockWorkspaceId,
        currentPlan: 'Free',
        usagePercentage: 100,
      };

      mockPrismaService.workspaceMember.findFirst.mockResolvedValue(
        mockWorkspaceMember,
      );
      mockPlanLimitsService.checkPlanLimits.mockResolvedValue(mockPlanCheck);

      // Act
      try {
        await service.create(mockCreateSquadDto, mockUserId);
      } catch (error) {
        // Expected error
      }

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith(
        '🔒 [SquadService] Verificando limites do plano para criação de squad',
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '❌ [SquadService] Limite de squads atingido para este plano',
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '📊 [SquadService] Uso atual: 1/1',
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '📈 [SquadService] Plano atual: Free',
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '🚀 [SquadService] Plano sugerido: Plus',
      );

      consoleSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });
  });
});
