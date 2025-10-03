import { OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
export declare class PrismaService extends PrismaClient implements OnModuleInit {
    private readonly logger;
    private readonly maxRetries;
    private readonly retryDelayMs;
    constructor();
    onModuleInit(): Promise<void>;
    private connectWithRetry;
    private sleep;
    onModuleDestroy(): Promise<void>;
    healthCheck(): Promise<boolean>;
}
