import { Test, TestingModule } from '@nestjs/testing';
import { TaskService } from '../src/api/task/task.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { ThreadType } from '@prisma/client';

describe('TaskService - ThreadType', () => {
  let service: TaskService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              create: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TaskService>(TaskService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should create task with SINGLE threadType by default', async () => {
    const taskData = {
      name: 'Test Task',
      instructions: 'Test instructions',
      workspaceId: 'workspace-123',
    };

    const expectedTask = {
      ...taskData,
      id: 'task-123',
      threadType: ThreadType.SINGLE,
      status: 'DRAFT',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(prisma.task, 'create').mockResolvedValue(expectedTask as any);

    const result = await service.create(taskData);

    expect(prisma.task.create).toHaveBeenCalledWith({
      data: {
        ...taskData,
        threadType: ThreadType.SINGLE,
        status: 'DRAFT',
        maxRetries: 3,
        retryDelay: 300,
        timeout: 3600,
      },
      include: expect.any(Object),
    });

    expect(result.threadType).toBe(ThreadType.SINGLE);
  });

  it('should create task with specified threadType', async () => {
    const taskData = {
      name: 'Test Task',
      instructions: 'Test instructions',
      workspaceId: 'workspace-123',
      threadType: ThreadType.MULTIPLE,
    };

    const expectedTask = {
      ...taskData,
      id: 'task-123',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(prisma.task, 'create').mockResolvedValue(expectedTask as any);

    const result = await service.create(taskData);

    expect(prisma.task.create).toHaveBeenCalledWith({
      data: {
        ...taskData,
        status: 'DRAFT',
        maxRetries: 3,
        retryDelay: 300,
        timeout: 3600,
      },
      include: expect.any(Object),
    });

    expect(result.threadType).toBe(ThreadType.MULTIPLE);
  });

  it('should update task threadType', async () => {
    const taskId = 'task-123';
    const updateData = {
      threadType: ThreadType.PER_EXECUTION,
    };

    const existingTask = {
      id: taskId,
      name: 'Test Task',
      threadType: ThreadType.SINGLE,
      status: 'DRAFT',
    };

    const updatedTask = {
      ...existingTask,
      threadType: ThreadType.PER_EXECUTION,
    };

    jest
      .spyOn(prisma.task, 'findUnique')
      .mockResolvedValue(existingTask as any);
    jest.spyOn(prisma.task, 'update').mockResolvedValue(updatedTask as any);

    const result = await service.update(taskId, updateData);

    expect(prisma.task.update).toHaveBeenCalledWith({
      where: { id: taskId },
      data: updateData,
      include: expect.any(Object),
    });

    expect(result.threadType).toBe(ThreadType.PER_EXECUTION);
  });

  it('should find task with threadType', async () => {
    const taskId = 'task-123';
    const expectedTask = {
      id: taskId,
      name: 'Test Task',
      threadType: ThreadType.MULTIPLE,
      status: 'ACTIVE',
    };

    jest.spyOn(prisma.task, 'findFirst').mockResolvedValue(expectedTask as any);

    const result = await service.findOne(taskId);

    expect(prisma.task.findFirst).toHaveBeenCalledWith({
      where: {
        id: taskId,
        deletedAt: null,
      },
      include: expect.any(Object),
    });

    expect(result.threadType).toBe(ThreadType.MULTIPLE);
  });
});
