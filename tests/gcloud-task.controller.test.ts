import { Test, TestingModule } from '@nestjs/testing';
import { GCloudTaskController } from '../src/api/task/gcloud-task.controller';
import { GCloudTaskService } from '../src/api/task/gcloud-task.service';

describe('GCloudTaskController', () => {
  let controller: GCloudTaskController;
  let gcloudTaskService: GCloudTaskService;

  beforeEach(async () => {
    const mockGCloudTaskService = {
      executeTask: jest.fn(),
      healthCheck: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GCloudTaskController],
      providers: [
        {
          provide: GCloudTaskService,
          useValue: mockGCloudTaskService,
        },
      ],
    }).compile();

    controller = module.get<GCloudTaskController>(GCloudTaskController);
    gcloudTaskService = module.get<GCloudTaskService>(GCloudTaskService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('executeTask', () => {
    it('deve delegar execução para GCloudTaskService', async () => {
      // Arrange
      const requestBody = {
        taskId: 'test-task-123',
        executionType: 'scheduled' as const,
      };

      const mockResult = {
        success: true,
        message: 'Task executada com sucesso',
        executionId: 'execution-123',
        taskId: 'test-task-123',
      };

      (gcloudTaskService.executeTask as jest.Mock).mockResolvedValue(mockResult);

      // Act
      const result = await controller.executeTask(requestBody);

      // Assert
      expect(result).toEqual(mockResult);
      expect(gcloudTaskService.executeTask).toHaveBeenCalledWith(requestBody);
    });
  });

  describe('healthCheck', () => {
    it('deve delegar health check para GCloudTaskService', async () => {
      // Arrange
      const mockResult = {
        success: true,
        message: 'Serviço funcionando corretamente',
        timestamp: new Date().toISOString(),
        service: 'gcloud-task-executor',
      };

      (gcloudTaskService.healthCheck as jest.Mock).mockResolvedValue(mockResult);

      // Act
      const result = await controller.healthCheck();

      // Assert
      expect(result).toEqual(mockResult);
      expect(gcloudTaskService.healthCheck).toHaveBeenCalled();
    });
  });
});