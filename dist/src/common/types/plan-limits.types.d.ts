export declare enum PlanAction {
    AGENT_CREATION = "AGENT_CREATION",
    SQUAD_CREATION = "SQUAD_CREATION",
    CONTACT_IMPORT = "CONTACT_IMPORT",
    API_CALL = "API_CALL",
    STORAGE_UPLOAD = "STORAGE_UPLOAD",
    INTEGRATION_ADD = "INTEGRATION_ADD",
    FLOW_CREATION = "FLOW_CREATION",
    BOARD_CREATION = "BOARD_CREATION",
    WEBCHAT_CREATION = "WEBCHAT_CREATION",
    MODEL_WITH_OWN_KEYS = "MODEL_WITH_OWN_KEYS",
    CREDIT_PACKAGE_CREATION = "CREDIT_PACKAGE_CREATION"
}
export interface PlanLimits {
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
}
export interface PlanUsage {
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
}
export interface PlanCheckResult {
    allowed: boolean;
    currentUsage: number;
    limit: number;
    action: PlanAction;
    message: string;
    upgradeRequired: boolean;
    suggestedPlan?: string;
    errorCode?: string;
    workspaceId: string;
    currentPlan: string;
    usagePercentage: number;
}
export interface PlanLimitConfig {
    action: PlanAction;
    field: keyof PlanLimits;
    quantity?: number;
    message: string;
}
export interface PlanLimitException extends Error {
    code: string;
    data: PlanCheckResult;
    statusCode: number;
}
