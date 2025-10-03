import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { GenericRepositoryMethod } from '../../repositories/generic-repositorie-methods';
import { CreateToolDto } from './dto/create-tool';
import { ToolService } from './tool.service';

describe('ToolService', () => {
  let service: ToolService;
  let prismaService: PrismaService;
  let queryParserService: QueryParserService;
  let toolRepository: GenericRepositoryMethod<any>;

  const mockPrismaService = {
    tool: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    agent: {
      findUnique: jest.fn(),
    },
    workspaceMember: {
      findFirst: jest.fn(),
    },
  };

  const mockQueryParserService = {
    parseQuery: jest.fn(),
  };

  const mockToolRepository = {
    makeSlug: jest.fn(),
    findBySlug: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    hardDelete: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    exists: jest.fn(),
    findWithQuery: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ToolService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: QueryParserService,
          useValue: mockQueryParserService,
        },
        {
          provide: GenericRepositoryMethod,
          useValue: mockToolRepository,
        },
      ],
    }).compile();

    service = module.get<ToolService>(ToolService);
    prismaService = module.get<PrismaService>(PrismaService);
    queryParserService = module.get<QueryParserService>(QueryParserService);
    toolRepository = module.get<GenericRepositoryMethod<any>>(
      GenericRepositoryMethod,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createToolDto = {
      name: 'Test Tool',
      description: 'Test Description',
      agentId: 'agent-id',
    };
    const userId = 'user-id';

    beforeEach(() => {
      mockToolRepository.makeSlug.mockReturnValue('test-tool');
      mockToolRepository.findBySlug.mockResolvedValue(null);
      mockPrismaService.agent.findUnique.mockResolvedValue({
        id: 'agent-id',
        workspaceId: 'workspace-id',
        createdById: 'other-user-id',
      });
      mockPrismaService.workspaceMember.findFirst.mockResolvedValue({
        id: 'membership-id',
      });
      mockToolRepository.create.mockResolvedValue({
        id: 'tool-id',
        ...createToolDto,
      });
    });

    it('should create a tool successfully', async () => {
      const result = await service.create(
        createToolDto as CreateToolDto,
        userId,
      );

      expect(result).toEqual({
        id: 'tool-id',
        ...createToolDto,
      });
      expect(mockToolRepository.create).toHaveBeenCalledWith({
        ...createToolDto,
        slug: 'test-tool',
        config: {},
        isActive: true,
      });
    });

    it('should throw ConflictException if tool with same slug exists', async () => {
      mockToolRepository.findBySlug.mockResolvedValue({ id: 'existing-tool' });

      await expect(
        service.create(createToolDto as CreateToolDto, userId),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException if agent does not exist', async () => {
      mockPrismaService.agent.findUnique.mockResolvedValue(null);

      await expect(
        service.create(createToolDto as CreateToolDto, userId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('should return a tool by id', async () => {
      const expectedTool = { id: 'tool-id', name: 'Test Tool' };
      mockToolRepository.findById.mockResolvedValue(expectedTool);

      const result = await service.findOne('tool-id');

      expect(result).toEqual(expectedTool);
      expect(mockToolRepository.findById).toHaveBeenCalledWith('tool-id');
    });

    it('should throw NotFoundException if tool not found', async () => {
      mockToolRepository.findById.mockResolvedValue(null);

      await expect(service.findOne('tool-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByAgent', () => {
    it('should return tools by agent id', async () => {
      const expectedTools = [
        { id: 'tool-1', name: 'Tool 1' },
        { id: 'tool-2', name: 'Tool 2' },
      ];

      mockPrismaService.agent.findUnique.mockResolvedValue({ id: 'agent-id' });
      mockPrismaService.tool.findMany.mockResolvedValue(expectedTools);

      const result = await service.findByAgent('agent-id');

      expect(result).toEqual(expectedTools);
      expect(mockPrismaService.tool.findMany).toHaveBeenCalledWith({
        where: { agentId: 'agent-id' },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should throw NotFoundException if agent not found', async () => {
      mockPrismaService.agent.findUnique.mockResolvedValue(null);

      await expect(service.findByAgent('agent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('toggleStatus', () => {
    it('should toggle tool status successfully', async () => {
      const currentTool = { id: 'tool-id', isActive: true };
      const updatedTool = { id: 'tool-id', isActive: false };

      mockToolRepository.findById.mockResolvedValue(currentTool);
      mockToolRepository.update.mockResolvedValue(updatedTool);

      const result = await service.toggleStatus('tool-id');

      expect(result).toEqual(updatedTool);
      expect(mockToolRepository.update).toHaveBeenCalledWith('tool-id', {
        isActive: false,
      });
    });

    it('should throw NotFoundException if tool not found', async () => {
      mockToolRepository.findById.mockResolvedValue(null);

      await expect(service.toggleStatus('tool-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
