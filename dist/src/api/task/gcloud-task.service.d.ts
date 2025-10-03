import { PrismaService } from '../../prisma/prisma.service';
import { TaskWorkerService } from './task-worker.service';
interface GCloudTaskRequest {
    taskId: string;
    executionType: 'scheduled' | 'manual' | 'immediate';
}
export declare class GCloudTaskService {
    private readonly prisma;
    private readonly taskWorkerService;
    private readonly logger;
    constructor(prisma: PrismaService, taskWorkerService: TaskWorkerService);
    executeTask(body: GCloudTaskRequest): Promise<{
        success: boolean;
        message: string;
        executionId: string;
        taskId: string;
        processingTime: string;
        error?: undefined;
    } | {
        success: boolean;
        message: any;
        error: any;
        processingTime: string;
        executionId?: undefined;
        taskId?: undefined;
    }>;
    healthCheck(): Promise<{
        success: boolean;
        message: string;
        timestamp: string;
        service: string;
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        timestamp: string;
        service?: undefined;
    }>;
}
export {};
