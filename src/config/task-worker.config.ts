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

export function getTaskWorkerConfig(configService: ConfigService): TaskWorkerConfig {
  return {
    enabled: configService.get('TASK_WORKER_ENABLED', 'true') === 'true',
    interval: parseInt(configService.get('TASK_WORKER_INTERVAL', '60000')),
    maxConcurrent: parseInt(configService.get('TASK_WORKER_MAX_CONCURRENT', '5')),
    timeout: parseInt(configService.get('TASK_WORKER_TIMEOUT', '3600000')),
    streamInactivityTimeout: parseInt(configService.get('TASK_WORKER_STREAM_TIMEOUT', '120000')),
    useGoogleCloudScheduler: configService.get('USE_GOOGLE_CLOUD_SCHEDULER', 'false') === 'true',
    gcloudProjectId: configService.get('GCLOUD_PROJECT_ID', 'supersquad-468119'),
    gcloudLocation: configService.get('GCLOUD_LOCATION', 'us-central1'),
    gcloudQueueName: configService.get('GCLOUD_QUEUE_NAME', 'task-execution-queue'),
  };
}