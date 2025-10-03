import { ConfigService } from '@nestjs/config';
import { TaskWorkerConfig } from '../config/task-worker.config';
export declare class GoogleCloudSchedulerService {
    private readonly configService;
    private readonly logger;
    private readonly config;
    private readonly schedulerClient;
    constructor(configService: ConfigService);
    createScheduledTask(taskId: string, cronExpression: string, taskName: string): Promise<{
        success: boolean;
        jobName?: string;
        error?: string;
    }>;
    deleteScheduledTask(jobName: string): Promise<{
        success: boolean;
        error?: string;
    }>;
    listScheduledTasks(): Promise<{
        success: boolean;
        jobs?: any[];
        error?: string;
    }>;
    runScheduledTask(jobName: string): Promise<{
        success: boolean;
        error?: string;
    }>;
    isEnabled(): boolean;
    getConfig(): TaskWorkerConfig;
}
