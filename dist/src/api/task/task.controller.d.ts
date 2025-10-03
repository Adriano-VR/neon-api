import { TaskService } from './task.service';
import { TaskWorkerService } from './task-worker.service';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { PrismaService } from '../../prisma/prisma.service';
export declare class TaskController {
    private readonly taskService;
    private readonly taskWorkerService;
    private readonly queryParserService;
    private readonly prisma;
    constructor(taskService: TaskService, taskWorkerService: TaskWorkerService, queryParserService: QueryParserService, prisma: PrismaService);
    findAll(query: any, req: any): Promise<({
        [x: string]: ({
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        } | {
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        })[] | ({
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        } | {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        })[] | {
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        }[] | {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        }[];
        [x: number]: never;
        [x: symbol]: never;
    } & {
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        isActive: boolean;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        description: string | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        timeout: number;
        instructions: string;
        projectId: string | null;
        squadId: string | null;
        agentId: string | null;
        maxRetries: number;
        frequency: import("@prisma/client/runtime/library").JsonValue | null;
        nextExecutionAt: Date | null;
        lastExecutionAt: Date | null;
        retryDelay: number;
        threadType: import("@prisma/client").$Enums.TaskThreadType;
    })[]>;
    testSearch(query: any): Promise<({
        [x: string]: ({
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        } | {
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        })[] | ({
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        } | {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        })[] | {
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        }[] | {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        }[];
        [x: number]: never;
        [x: symbol]: never;
    } & {
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        isActive: boolean;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        description: string | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        timeout: number;
        instructions: string;
        projectId: string | null;
        squadId: string | null;
        agentId: string | null;
        maxRetries: number;
        frequency: import("@prisma/client/runtime/library").JsonValue | null;
        nextExecutionAt: Date | null;
        lastExecutionAt: Date | null;
        retryDelay: number;
        threadType: import("@prisma/client").$Enums.TaskThreadType;
    })[]>;
    findOne(id: string, query: any): Promise<{
        [x: string]: ({
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        } | {
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        })[] | ({
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        } | {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        })[] | {
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        }[] | {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        }[];
        [x: number]: never;
        [x: symbol]: never;
    } & {
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        isActive: boolean;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        description: string | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        timeout: number;
        instructions: string;
        projectId: string | null;
        squadId: string | null;
        agentId: string | null;
        maxRetries: number;
        frequency: import("@prisma/client/runtime/library").JsonValue | null;
        nextExecutionAt: Date | null;
        lastExecutionAt: Date | null;
        retryDelay: number;
        threadType: import("@prisma/client").$Enums.TaskThreadType;
    }>;
    create(body: any, req: any): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        agent: {
            id: string;
            name: string;
            slug: string;
            description: string;
        } | null;
    } & {
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        isActive: boolean;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        description: string | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        timeout: number;
        instructions: string;
        projectId: string | null;
        squadId: string | null;
        agentId: string | null;
        maxRetries: number;
        frequency: import("@prisma/client/runtime/library").JsonValue | null;
        nextExecutionAt: Date | null;
        lastExecutionAt: Date | null;
        retryDelay: number;
        threadType: import("@prisma/client").$Enums.TaskThreadType;
    }>;
    update(id: string, body: any, req: any): Promise<any>;
    remove(id: string): Promise<{
        message: string;
    }>;
    execute(id: string): Promise<{
        message: string;
        taskQueueId: string;
        executionId: string;
    }>;
    getWorkerStatus(): Promise<{
        enabled: boolean;
        isRunning: boolean;
        currentExecutions: number;
        maxConcurrent: number;
        workerId: string;
        interval: number;
        timeout: number;
    }>;
    enableWorker(): Promise<{
        message: string;
    }>;
    disableWorker(): Promise<{
        message: string;
    }>;
    runWorker(): Promise<{
        message: string;
        processedExecutions: number;
        failedExecutions: number;
    }>;
    getQueueStatus(): Promise<{
        queueStats: (import("@prisma/client").Prisma.PickEnumerable<import("@prisma/client").Prisma.TaskQueueGroupByOutputType, "isRecurring"[]> & {
            _count: {
                id: number;
            };
        })[];
        executionStats: (import("@prisma/client").Prisma.PickEnumerable<import("@prisma/client").Prisma.TaskExecutionGroupByOutputType, "status"[]> & {
            _count: {
                id: number;
            };
        })[];
        nextQueues: ({
            task: {
                name: string;
                status: import("@prisma/client").$Enums.TaskStatus;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            timeout: number;
            taskId: string;
            maxRetries: number;
            scheduledAt: Date;
            priority: number;
            cronExpression: string | null;
            isRecurring: boolean;
        })[];
        runningExecutions: ({
            task: {
                name: string;
                status: import("@prisma/client").$Enums.TaskStatus;
            };
        } & {
            error: string | null;
            result: import("@prisma/client/runtime/library").JsonValue | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.ExecutionStatus;
            timeout: number;
            taskId: string;
            startedAt: Date;
            endedAt: Date | null;
            retryCount: number;
            maxRetries: number;
            workerId: string | null;
            taskQueueId: string | null;
            scheduledAt: Date | null;
        })[];
    }>;
    reactivateTask(id: string): Promise<{
        message: string;
        taskQueueId: string;
        taskId?: undefined;
    } | {
        message: string;
        taskId: string;
        taskQueueId?: undefined;
    } | {
        message: string;
        taskQueueId: string;
        executionId: string;
        taskId?: undefined;
    }>;
    scheduleTask(id: string, body: {
        scheduledAt: string;
        priority?: number;
    }): Promise<{
        message: string;
        taskQueueId: string;
        executionId: string;
    }>;
}
