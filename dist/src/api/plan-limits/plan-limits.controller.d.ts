import { PlanLimitsService } from '../../common/services/plan-limits.service';
import { PlanAction, PlanCheckResult } from '../../common/types/plan-limits.types';
export declare class PlanLimitsController {
    private readonly planLimitsService;
    private readonly logger;
    constructor(planLimitsService: PlanLimitsService);
    checkAction(workspaceId: string, action: PlanAction, quantity?: number): Promise<PlanCheckResult>;
    getUsageStats(workspaceId: string): Promise<{
        usage: import("../../common/types/plan-limits.types").PlanUsage;
        limits: import("../../common/types/plan-limits.types").PlanLimits;
        planName: string;
        usagePercentages: Record<string, number>;
    }>;
    checkBatchActions(body: {
        workspaceId: string;
        actions: Array<{
            action: PlanAction;
            quantity?: number;
        }>;
    }): Promise<{
        results: {
            action: PlanAction;
            allowed: boolean;
            message: string;
            upgradeRequired: boolean;
            suggestedPlan: string | undefined;
        }[];
        allAllowed: boolean;
        upgradeRequired: boolean;
        suggestedPlan: string | undefined;
    }>;
    getPlanLimits(): Promise<{
        Starter: {
            agents: number;
            squads: number;
            contacts: number;
            apiCalls: number;
            storage: number;
            integrations: number;
            flows: number;
            boards: number;
            webchat: number;
            modelsWithOwnKeys: number;
            creditPackages: number;
            flowSteps: number;
            agentsPerSquad: number;
        };
        Pro: {
            agents: number;
            squads: number;
            contacts: number;
            apiCalls: number;
            storage: number;
            integrations: number;
            flows: number;
            boards: number;
            webchat: number;
            modelsWithOwnKeys: number;
            creditPackages: number;
            flowSteps: number;
            agentsPerSquad: number;
        };
        Enterprise: {
            agents: number;
            squads: number;
            contacts: number;
            apiCalls: number;
            storage: number;
            integrations: number;
            flows: number;
            boards: number;
            webchat: number;
            modelsWithOwnKeys: number;
            creditPackages: number;
            flowSteps: number;
            agentsPerSquad: number;
        };
    }>;
}
