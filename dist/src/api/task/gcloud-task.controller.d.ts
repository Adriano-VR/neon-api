import { GCloudTaskService } from './gcloud-task.service';
interface GCloudTaskRequest {
    taskId: string;
    executionType: 'scheduled' | 'manual' | 'immediate';
}
export declare class GCloudTaskController {
    private readonly gcloudTaskService;
    private readonly logger;
    constructor(gcloudTaskService: GCloudTaskService);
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
