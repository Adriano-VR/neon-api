import { ConfigService } from '@nestjs/config';
export interface TaskWorkerConfig {
    enabled: boolean;
    interval: number;
    maxConcurrent: number;
    timeout: number;
    streamInactivityTimeout: number;
    useGoogleCloudScheduler: boolean;
    gcloudProjectId: string;
    gcloudLocation: string;
    gcloudQueueName: string;
}
export declare function getTaskWorkerConfig(configService: ConfigService): TaskWorkerConfig;
