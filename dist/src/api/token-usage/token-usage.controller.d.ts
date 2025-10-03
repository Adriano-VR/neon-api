import { TokenUsageService } from '../../services/token-usage.service';
import { PrismaService } from '../../prisma/prisma.service';
export declare class TokenUsageController {
    private readonly tokenUsageService;
    private readonly prisma;
    constructor(tokenUsageService: TokenUsageService, prisma: PrismaService);
    getUsageReport(req: any, period?: 'daily' | 'monthly', startDate?: string, endDate?: string, workspaceId?: string): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
    getCurrentUsage(req: any, workspaceId?: string): Promise<{
        success: boolean;
        data: {
            monthly: {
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
            };
            daily: {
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
            };
            timestamp: string;
        };
    } | {
        success: boolean;
        data: {
            monthly: {
                aggregations: never[];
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
                } | null | undefined;
                summary: {
                    totalTokens: number;
                    totalCost: number;
                    totalRequests: number;
                };
            };
            daily: {
                aggregations: never[];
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
                } | null | undefined;
                summary: {
                    totalTokens: number;
                    totalCost: number;
                    totalRequests: number;
                };
            };
            timestamp: string;
        };
    }>;
    getUsageLimits(req: any, workspaceId?: string): Promise<{
        success: boolean;
        data: {
            limits: any;
            allowed: boolean;
            reason: string | undefined;
            currentUsage: any;
        };
    }>;
    getUsageAlerts(req: any, workspaceId?: string, status?: 'ACTIVE' | 'WARNING' | 'EXCEEDED' | 'SUSPENDED'): Promise<{
        success: boolean;
        data: ({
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
            status: import("@prisma/client").$Enums.LimitStatus;
            userId: string | null;
            currentUsage: number;
            periodStart: Date;
            periodEnd: Date;
            limitType: string;
            limitValue: number;
            usagePercentage: number;
            isNotified: boolean;
            notifiedAt: Date | null;
        })[];
    }>;
    getUsageByAgent(req: any, workspaceId?: string, period?: 'daily' | 'monthly', startDate?: string, endDate?: string): Promise<{
        success: boolean;
        data: ({
            agent: {
                id: string;
                name: string;
                slug: string;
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
    }>;
    getUsageByUser(req: any, workspaceId?: string, period?: 'daily' | 'monthly', startDate?: string, endDate?: string): Promise<{
        success: boolean;
        data: ({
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
    }>;
    private verifyWorkspaceAccess;
    private getWorkspaceAlerts;
    private getUsageByAgentReport;
    private getUsageByUserReport;
}
