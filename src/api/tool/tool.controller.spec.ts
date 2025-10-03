import { Test, TestingModule } from '@nestjs/testing';
import { ModelQuery } from 'src/types/infTypes';
import { ToolController } from './tool.controller';
import { ToolService } from './tool.service';

describe('ToolController', () => {
  let controller: ToolController;
  let service: ToolService;

  const mockToolService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    findBySlug: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    hardDelete: jest.fn(),
    toggleStatus: jest.fn(),
    findByAgent: jest.fn(),
    count: jest.fn(),
    exists: jest.fn(),
    findByType: jest.fn(),
    findActive: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ToolController],
      providers: [
        {
          provide: ToolService,
          useValue: mockToolService,
        },
      ],
    }).compile();

    controller = module.get<ToolController>(ToolController);
    service = module.get<ToolService>(ToolService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have ToolService injected', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a tool successfully', async () => {
      const createToolDto = {
        name: 'Test Tool',
        description: 'Test Description',
        agentId: 'agent-id',
      };
      const userId = 'user-id';
      const expectedResult = { id: 'tool-id', ...createToolDto };

      mockToolService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(createToolDto, {
        user: { sub: userId },
      });

      expect(result).toEqual(expectedResult);
      expect(mockToolService.create).toHaveBeenCalledWith(
        createToolDto,
        userId,
      );
    });
  });

  describe('findAll', () => {
    it('should return all tools', async () => {
      const expectedResult = [{ id: 'tool-1' }, { id: 'tool-2' }];
      mockToolService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll({} as ModelQuery<'Tool'>);

      expect(result).toEqual(expectedResult);
      expect(mockToolService.findAll).toHaveBeenCalledWith({});
    });
  });

  describe('findOne', () => {
    it('should return a tool by id', async () => {
      const expectedResult = { id: 'tool-id', name: 'Test Tool' };
      mockToolService.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne({ id: 'tool-id' });

      expect(result).toEqual(expectedResult);
      expect(mockToolService.findOne).toHaveBeenCalledWith('tool-id');
    });
  });

  describe('toggleStatus', () => {
    it('should toggle tool status successfully', async () => {
      const expectedResult = { id: 'tool-id', isActive: false };
      mockToolService.toggleStatus.mockResolvedValue(expectedResult);

      const result = await controller.toggleStatus({ id: 'tool-id' });

      expect(result).toEqual(expectedResult);
      expect(mockToolService.toggleStatus).toHaveBeenCalledWith('tool-id');
    });
  });
});
