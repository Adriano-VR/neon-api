import { PrismaService } from '../../prisma/prisma.service';
import { PlanAction, PlanCheckResult, PlanLimits, PlanUsage } from '../types/plan-limits.types';
export declare class PlanLimitsService {
    private readonly prisma;
    private readonly logger;
    private readonly actionConfigs;
    constructor(prisma: PrismaService);
    checkPlanLimits(workspaceId: string, action: PlanAction, quantity?: number): Promise<PlanCheckResult>;
    private getWorkspaceWithPlan;
    private getCurrentUsage;
    private getPlanLimits;
    private getSuggestedPlan;
    getUsageStats(workspaceId: string): Promise<{
        usage: PlanUsage;
        limits: PlanLimits;
        planName: string;
        usagePercentages: Record<string, number>;
    }>;
}
