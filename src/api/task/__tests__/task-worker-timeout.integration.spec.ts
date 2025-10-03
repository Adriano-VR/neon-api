import { Test, TestingModule } from '@nestjs/testing';
import { TaskWorkerService } from '../task-worker.service';
import { TaskService } from '../task.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { AgentVoltService } from '../../../services/agent-volt.service';
import { ChatStreamingService } from '../../chat/chat-streaming.service';
import { Readable } from 'stream';

describe('TaskWorkerService - Timeout Integration Tests', () => {
  let taskWorkerService: TaskWorkerService;
  let taskService: TaskService;
  let mockPrismaService: jest.Mocked<PrismaService>;
  let mockAgentVoltService: jest.Mocked<AgentVoltService>;
  let mockChatStreamingService: jest.Mocked<ChatStreamingService>;

  beforeEach(async () => {
    const mockPrisma = {
      taskExecution: {
        findUnique: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
      },
      task: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    const mockAgentVolt = {
      streamWithAgentVolt: jest.fn(),
    };

    const mockChatStreaming = {
      createStream: jest.fn(),
      getAgent: jest.fn().mockResolvedValue({
        id: 'agent-123',
        name: 'Test Agent',
        status: 'ACTIVE'
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskWorkerService,
        TaskService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              const config = {
                'TASK_WORKER_ENABLED': true,
                'TASK_WORKER_INTERVAL': 60000,
                'TASK_WORKER_MAX_CONCURRENT': 5,
                'TASK_WORKER_TIMEOUT': 3600000,
                'TASK_WORKER_STREAM_INACTIVITY_TIMEOUT': 2000, // 2 segundos para teste
              };
              return config[key] || defaultValue;
            }),
          },
        },
        {
          provide: AgentVoltService,
          useValue: mockAgentVolt,
        },
        {
          provide: ChatStreamingService,
          useValue: mockChatStreaming,
        },
      ],
    }).compile();

    taskWorkerService = module.get<TaskWorkerService>(TaskWorkerService);
    taskService = module.get<TaskService>(TaskService);
    mockPrismaService = module.get(PrismaService);
    mockAgentVoltService = module.get(AgentVoltService);
    mockChatStreamingService = module.get(ChatStreamingService);
  });

  describe('Stream Timeout Integration', () => {
    it('should handle stream timeout and mark execution as failed', async () => {
      // Mock execution data
      const mockExecution = {
        id: 'exec-123',
        taskId: 'task-123',
        status: 'RUNNING',
        startedAt: new Date(),
      };

      const mockTask = {
        id: 'task-123',
        name: 'Test Task',
        agentId: 'agent-123',
        threadType: 'SINGLE',
      };

      // Mock task service methods
      jest.spyOn(taskService, 'startExecution').mockResolvedValue(mockExecution as any);
      jest.spyOn(taskService, 'failExecution').mockResolvedValue(undefined);

      // Mock executeTask to throw timeout error directly
      jest.spyOn(taskWorkerService as any, 'executeTask')
        .mockRejectedValue(new Error('Streaming timeout: Stream timeout - inatividade'));

      // Execute task
      try {
        await taskWorkerService['processExecution'](mockExecution, mockTask);
      } catch (error) {
        // Expected to fail
      }

      // Verify that failExecution was called with timeout message
      expect(taskService.failExecution).toHaveBeenCalledWith(
        'exec-123',
        'Stream timeout: VoltAgent não respondeu por mais de 2 minutos'
      );
    });
  });
});
