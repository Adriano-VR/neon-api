"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var PlanLimitsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanLimitsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const plan_limits_types_1 = require("../types/plan-limits.types");
let PlanLimitsService = PlanLimitsService_1 = class PlanLimitsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(PlanLimitsService_1.name);
        this.actionConfigs = {
            [plan_limits_types_1.PlanAction.AGENT_CREATION]: {
                action: plan_limits_types_1.PlanAction.AGENT_CREATION,
                field: 'agents',
                message: 'Limite de agentes atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.SQUAD_CREATION]: {
                action: plan_limits_types_1.PlanAction.SQUAD_CREATION,
                field: 'squads',
                message: 'Limite de squads atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.CONTACT_IMPORT]: {
                action: plan_limits_types_1.PlanAction.CONTACT_IMPORT,
                field: 'contacts',
                message: 'Limite de contatos atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.API_CALL]: {
                action: plan_limits_types_1.PlanAction.API_CALL,
                field: 'apiCalls',
                message: 'Limite de chamadas de API atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.STORAGE_UPLOAD]: {
                action: plan_limits_types_1.PlanAction.STORAGE_UPLOAD,
                field: 'storage',
                message: 'Limite de armazenamento atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.INTEGRATION_ADD]: {
                action: plan_limits_types_1.PlanAction.INTEGRATION_ADD,
                field: 'integrations',
                message: 'Limite de integrações atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.FLOW_CREATION]: {
                action: plan_limits_types_1.PlanAction.FLOW_CREATION,
                field: 'flows',
                message: 'Limite de fluxos atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.BOARD_CREATION]: {
                action: plan_limits_types_1.PlanAction.BOARD_CREATION,
                field: 'boards',
                message: 'Limite de quadros atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.WEBCHAT_CREATION]: {
                action: plan_limits_types_1.PlanAction.WEBCHAT_CREATION,
                field: 'webchat',
                message: 'Limite de webchats atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.MODEL_WITH_OWN_KEYS]: {
                action: plan_limits_types_1.PlanAction.MODEL_WITH_OWN_KEYS,
                field: 'modelsWithOwnKeys',
                message: 'Limite de modelos com chaves próprias atingido para este plano',
            },
            [plan_limits_types_1.PlanAction.CREDIT_PACKAGE_CREATION]: {
                action: plan_limits_types_1.PlanAction.CREDIT_PACKAGE_CREATION,
                field: 'creditPackages',
                message: 'Limite de pacotes de crédito atingido para este plano',
            },
        };
    }
    checkPlanLimits(workspaceId_1, action_1) {
        return __awaiter(this, arguments, void 0, function* (workspaceId, action, quantity = 1) {
            var _a, _b, _c;
            this.logger.log(`🔒 Verificando limites para workspace: ${workspaceId}, ação: ${action}`);
            try {
                const workspace = yield this.getWorkspaceWithPlan(workspaceId);
                if (!workspace) {
                    throw new Error(`Workspace não encontrado: ${workspaceId}`);
                }
                const planName = ((_c = (_b = (_a = workspace.subscription) === null || _a === void 0 ? void 0 : _a.price) === null || _b === void 0 ? void 0 : _b.product) === null || _c === void 0 ? void 0 : _c.name) || 'Free';
                const planLimits = this.getPlanLimits(planName);
                const currentUsage = yield this.getCurrentUsage(workspaceId);
                const actionConfig = this.actionConfigs[action];
                if (!actionConfig) {
                    throw new Error(`Ação não configurada: ${action}`);
                }
                const field = actionConfig.field;
                const currentValue = currentUsage[field] || 0;
                const limit = planLimits[field];
                const newValue = currentValue + quantity;
                this.logger.log(`📊 Verificação: ${field} - Atual: ${currentValue}, Limite: ${limit}, Novo: ${newValue}`);
                const allowed = limit === -1 ? true : newValue <= limit;
                const usagePercentage = limit === -1 ? 0 : Math.round((newValue / limit) * 100);
                const upgradeRequired = !allowed;
                const suggestedPlan = upgradeRequired
                    ? this.getSuggestedPlan(planName)
                    : undefined;
                const result = {
                    allowed,
                    currentUsage: currentValue,
                    limit,
                    action,
                    message: actionConfig.message,
                    upgradeRequired,
                    suggestedPlan,
                    errorCode: upgradeRequired ? 'PLAN_LIMIT_EXCEEDED' : undefined,
                    workspaceId,
                    currentPlan: planName,
                    usagePercentage,
                };
                if (allowed) {
                    this.logger.log(`✅ Limite permitido: ${currentValue}/${limit} ${field}`);
                }
                else {
                    this.logger.warn(`❌ Limite excedido: ${currentValue}/${limit} ${field}`);
                }
                return result;
            }
            catch (error) {
                this.logger.error(`💥 Erro ao verificar limites: ${error.message}`);
                throw error;
            }
        });
    }
    getWorkspaceWithPlan(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma.workspace.findUnique({
                where: { id: workspaceId },
                select: {
                    id: true,
                    name: true,
                    subscription: {
                        select: {
                            status: true,
                            currentPeriodEnd: true,
                            price: {
                                select: {
                                    product: {
                                        select: {
                                            name: true,
                                            slug: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            });
        });
    }
    getCurrentUsage(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [agentsCount, squadsCount, contactsCount, flowsCount] = yield Promise.all([
                this.prisma.agent.count({ where: { workspaceId } }),
                this.prisma.squad.count({ where: { workspaceId } }),
                this.prisma.contact.count({ where: { workspaceId } }),
                this.prisma.flow.count({ where: { workspaceId } }),
            ]);
            const apiCalls = 0;
            const storage = 0;
            const flowSteps = 0;
            const agentsPerSquad = 0;
            return {
                agents: agentsCount,
                squads: squadsCount,
                contacts: contactsCount,
                apiCalls,
                storage,
                integrations: 0,
                flows: flowsCount,
                boards: 0,
                webchat: 0,
                modelsWithOwnKeys: 0,
                creditPackages: 0,
                flowSteps,
                agentsPerSquad,
            };
        });
    }
    getPlanLimits(planName) {
        const limits = {
            'Free': {
                agents: 3,
                squads: 1,
                contacts: 100,
                apiCalls: 50,
                storage: 1 * 1024 * 1024 * 1024,
                integrations: 1,
                flows: 1,
                boards: 1,
                webchat: 1,
                modelsWithOwnKeys: 2,
                creditPackages: 1,
                flowSteps: 10,
                agentsPerSquad: 3,
            },
            'Plus': {
                agents: 7,
                squads: 2,
                contacts: 5000,
                apiCalls: 1000,
                storage: 10 * 1024 * 1024 * 1024,
                integrations: 13,
                flows: 10,
                boards: -1,
                webchat: 3,
                modelsWithOwnKeys: 10,
                creditPackages: 1,
                flowSteps: 50,
                agentsPerSquad: 7,
            },
            'Plus+': {
                agents: 15,
                squads: 4,
                contacts: 15000,
                apiCalls: 5000,
                storage: 25 * 1024 * 1024 * 1024,
                integrations: 28,
                flows: -1,
                boards: -1,
                webchat: 5,
                modelsWithOwnKeys: -1,
                creditPackages: 1,
                flowSteps: -1,
                agentsPerSquad: 15,
            },
            'Pro': {
                agents: -1,
                squads: -1,
                contacts: 100000,
                apiCalls: 50000,
                storage: 100 * 1024 * 1024 * 1024,
                integrations: -1,
                flows: -1,
                boards: -1,
                webchat: -1,
                modelsWithOwnKeys: -1,
                creditPackages: 1,
                flowSteps: -1,
                agentsPerSquad: -1,
            },
            'Starter': {
                agents: 3,
                squads: 1,
                contacts: 100,
                apiCalls: 50,
                storage: 1 * 1024 * 1024 * 1024,
                integrations: 1,
                flows: 1,
                boards: 1,
                webchat: 1,
                modelsWithOwnKeys: 2,
                creditPackages: 1,
                flowSteps: 10,
                agentsPerSquad: 3,
            },
            'Enterprise': {
                agents: -1,
                squads: -1,
                contacts: -1,
                apiCalls: -1,
                storage: 1024 * 1024 * 1024 * 1024,
                integrations: -1,
                flows: -1,
                boards: -1,
                webchat: -1,
                modelsWithOwnKeys: -1,
                creditPackages: -1,
                flowSteps: -1,
                agentsPerSquad: -1,
            },
        };
        return limits[planName] || limits['Free'];
    }
    getSuggestedPlan(currentPlan) {
        const suggestions = {
            'Free': 'Plus',
            'Plus': 'Plus+',
            'Plus+': 'Pro',
            'Pro': 'Pro',
            'Starter': 'Plus',
            'Enterprise': 'Pro',
        };
        return suggestions[currentPlan] || 'Plus';
    }
    getUsageStats(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            const usage = yield this.getCurrentUsage(workspaceId);
            const workspace = yield this.getWorkspaceWithPlan(workspaceId);
            if (!workspace) {
                throw new Error(`Workspace não encontrado: ${workspaceId}`);
            }
            const planName = ((_c = (_b = (_a = workspace.subscription) === null || _a === void 0 ? void 0 : _a.price) === null || _b === void 0 ? void 0 : _b.product) === null || _c === void 0 ? void 0 : _c.name) || 'Free';
            const limits = this.getPlanLimits(planName);
            return {
                usage,
                limits,
                planName,
                usagePercentages: Object.keys(usage).reduce((acc, key) => {
                    const field = key;
                    const current = usage[field];
                    const limit = limits[field];
                    if (limit === -1) {
                        acc[field] = 0;
                    }
                    else {
                        acc[field] = Math.round((current / limit) * 100);
                    }
                    return acc;
                }, {}),
            };
        });
    }
};
exports.PlanLimitsService = PlanLimitsService;
exports.PlanLimitsService = PlanLimitsService = PlanLimitsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PlanLimitsService);
//# sourceMappingURL=plan-limits.service.js.map