export interface QueueTask<T = any> {
    id: string;
    key: string;
    data: T;
    attempts: number;
    maxAttempts: number;
    createdAt: Date;
    processor: (data: T) => Promise<any>;
}
export declare class LocalQueueService {
    private readonly logger;
    private readonly queues;
    private readonly processing;
    constructor();
    addTask<T>(queueName: string, key: string, data: T, processor: (data: T) => Promise<any>, maxAttempts?: number): Promise<void>;
    private processQueue;
    private extractTimestampFromKey;
    getQueueStatus(): Record<string, {
        pending: number;
        processing: boolean;
        tasks: Array<{
            key: string;
            id: string;
            attempts: number;
            timestamp: number;
        }>;
    }>;
    getQueueStats(): {
        totalQueues: number;
        totalTasks: number;
        processingQueues: number;
        queueDetails: Record<string, any>;
    };
    clearQueue(queueName: string): void;
    clearAllQueues(): void;
}
