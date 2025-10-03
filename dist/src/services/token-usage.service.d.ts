import { PrismaService } from '../prisma/prisma.service';
export declare class TokenUsageService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    calculateTokens(text: string, model?: string): number;
    calculateCost(inputTokens: number, outputTokens: number, model: string): number;
    recordTokenUsage({ workspaceId, userId, agentId, threadId, dialogId, inputTokens, outputTokens, model, provider, metadata, }: {
        workspaceId: string;
        userId: string;
        agentId: string;
        threadId?: string;
        dialogId?: string;
        inputTokens: number;
        outputTokens: number;
        model?: string;
        provider?: string;
        metadata?: any;
    }): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue;
        agentId: string;
        userId: string;
        provider: string | null;
        model: string | null;
        threadId: string | null;
        dialogId: string | null;
        inputTokens: number;
        outputTokens: number;
        totalTokens: number;
        estimatedCost: number;
        usageDate: Date;
    }>;
    checkUsageLimits(workspaceId: string, userId: string, requestTokens?: number): Promise<{
        allowed: boolean;
        reason?: string;
        currentUsage?: any;
        limits?: any;
    }>;
    private getUsageAggregation;
    private updateAggregations;
    private updateSingleAggregation;
    private createUsageLimitAlert;
    getUsageReport(workspaceId: string, period?: 'daily' | 'monthly', startDate?: Date, endDate?: Date): Promise<{
        aggregations: ({
            agent: {
                id: string;
                name: string;
                slug: string;
            } | null;
            user: {
                id: string;
                name: string;
                email: string;
            } | null;
        } & {
            id: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            agentId: string | null;
            userId: string | null;
            totalTokens: number;
            period: string;
            periodStart: Date;
            periodEnd: Date;
            totalInputTokens: number;
            totalOutputTokens: number;
            totalCost: number;
            requestCount: number;
        })[];
        limits: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            productId: string;
            features: import("@prisma/client/runtime/library").JsonValue;
            monthlyTokenLimit: number | null;
            monthlyInputLimit: number | null;
            monthlyOutputLimit: number | null;
            dailyTokenLimit: number | null;
            dailyInputLimit: number | null;
            dailyOutputLimit: number | null;
            maxTokensPerRequest: number | null;
            maxUsersPerWorkspace: number | null;
            requestsPerMinute: number | null;
            requestsPerHour: number | null;
            allowedModels: import("@prisma/client/runtime/library").JsonValue;
            allowedProviders: import("@prisma/client/runtime/library").JsonValue;
        } | null;
        summary: {
            totalTokens: number;
            totalCost: number;
            totalRequests: number;
        };
    }>;
}
