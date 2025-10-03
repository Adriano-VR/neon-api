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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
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
var PlanLimitsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanLimitsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const plan_limits_service_1 = require("../../common/services/plan-limits.service");
const plan_limits_types_1 = require("../../common/types/plan-limits.types");
let PlanLimitsController = PlanLimitsController_1 = class PlanLimitsController {
    constructor(planLimitsService) {
        this.planLimitsService = planLimitsService;
        this.logger = new common_1.Logger(PlanLimitsController_1.name);
    }
    checkAction(workspaceId, action, quantity) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔍 Verificando ação: ${action} para workspace: ${workspaceId}`);
            const result = yield this.planLimitsService.checkPlanLimits(workspaceId, action, quantity || 1);
            this.logger.log(`📊 Resultado da verificação: ${result.allowed ? '✅ Permitido' : '❌ Negado'}`);
            return result;
        });
    }
    getUsageStats(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📊 Obtendo estatísticas de uso para workspace: ${workspaceId}`);
            const stats = yield this.planLimitsService.getUsageStats(workspaceId);
            this.logger.log(`✅ Estatísticas obtidas para workspace: ${workspaceId}, plano: ${stats.planName}`);
            return stats;
        });
    }
    checkBatchActions(body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log(`🔍 Verificando lote de ações para workspace: ${body.workspaceId}`);
            const results = yield Promise.all(body.actions.map((_a) => __awaiter(this, [_a], void 0, function* ({ action, quantity }) {
                try {
                    const result = yield this.planLimitsService.checkPlanLimits(body.workspaceId, action, quantity || 1);
                    return {
                        action,
                        allowed: result.allowed,
                        message: result.message,
                        upgradeRequired: result.upgradeRequired,
                        suggestedPlan: result.suggestedPlan,
                    };
                }
                catch (error) {
                    this.logger.error(`💥 Erro ao verificar ação ${action}: ${error.message}`);
                    return {
                        action,
                        allowed: false,
                        message: `Erro ao verificar: ${error.message}`,
                        upgradeRequired: false,
                        suggestedPlan: undefined,
                    };
                }
            })));
            const allAllowed = results.every((result) => result.allowed);
            const upgradeRequired = results.some((result) => result.upgradeRequired);
            const suggestedPlan = (_a = results.find((result) => result.suggestedPlan)) === null || _a === void 0 ? void 0 : _a.suggestedPlan;
            this.logger.log(`📊 Resultado do lote: ${allAllowed ? '✅ Todas permitidas' : '❌ Algumas negadas'}`);
            return {
                results,
                allAllowed,
                upgradeRequired,
                suggestedPlan,
            };
        });
    }
    getPlanLimits() {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📋 Obtendo limites de todos os planos');
            const planLimits = {
                Starter: {
                    agents: 5,
                    squads: 3,
                    contacts: 1000,
                    apiCalls: 10000,
                    storage: 10 * 1024 * 1024 * 1024,
                    integrations: 2,
                    flows: 5,
                    boards: 3,
                    webchat: 1,
                    modelsWithOwnKeys: 0,
                    creditPackages: 1,
                    flowSteps: 50,
                    agentsPerSquad: 3,
                },
                Pro: {
                    agents: 25,
                    squads: 10,
                    contacts: 10000,
                    apiCalls: 100000,
                    storage: 100 * 1024 * 1024 * 1024,
                    integrations: 5,
                    flows: 20,
                    boards: 10,
                    webchat: 3,
                    modelsWithOwnKeys: 2,
                    creditPackages: 5,
                    flowSteps: 200,
                    agentsPerSquad: 5,
                },
                Enterprise: {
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
            this.logger.log('✅ Limites dos planos obtidos com sucesso');
            return planLimits;
        });
    }
};
exports.PlanLimitsController = PlanLimitsController;
__decorate([
    (0, common_1.Get)('check/:workspaceId/:action'),
    (0, swagger_1.ApiOperation)({
        summary: '🔒 Verificar se uma ação é permitida para um workspace',
        description: 'Verifica se uma ação específica pode ser executada baseada nos limites do plano do workspace',
    }),
    (0, swagger_1.ApiParam)({
        name: 'workspaceId',
        description: 'ID do workspace',
        example: 'workspace-123',
    }),
    (0, swagger_1.ApiParam)({
        name: 'action',
        description: 'Ação a ser verificada',
        enum: plan_limits_types_1.PlanAction,
        example: 'AGENT_CREATION',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'quantity',
        description: 'Quantidade para a ação (opcional)',
        required: false,
        type: Number,
        example: 1,
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Verificação realizada com sucesso',
        schema: {
            type: 'object',
            properties: {
                allowed: { type: 'boolean' },
                currentUsage: { type: 'number' },
                limit: { type: 'number' },
                action: { type: 'string' },
                message: { type: 'string' },
                upgradeRequired: { type: 'boolean' },
                suggestedPlan: { type: 'string' },
                errorCode: { type: 'string' },
                workspaceId: { type: 'string' },
                currentPlan: { type: 'string' },
                usagePercentage: { type: 'number' },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Limite do plano excedido',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'Workspace não encontrado',
    }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, common_1.Param)('action')),
    __param(2, (0, common_1.Query)('quantity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number]),
    __metadata("design:returntype", Promise)
], PlanLimitsController.prototype, "checkAction", null);
__decorate([
    (0, common_1.Get)('usage/:workspaceId'),
    (0, swagger_1.ApiOperation)({
        summary: '📊 Obter estatísticas de uso de um workspace',
        description: 'Retorna o uso atual e limites do workspace para dashboard e monitoramento',
    }),
    (0, swagger_1.ApiParam)({
        name: 'workspaceId',
        description: 'ID do workspace',
        example: 'workspace-123',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Estatísticas obtidas com sucesso',
        schema: {
            type: 'object',
            properties: {
                usage: {
                    type: 'object',
                    properties: {
                        agents: { type: 'number' },
                        squads: { type: 'number' },
                        contacts: { type: 'number' },
                        apiCalls: { type: 'number' },
                        storage: { type: 'number' },
                        integrations: { type: 'number' },
                        flows: { type: 'number' },
                        boards: { type: 'number' },
                        webchat: { type: 'number' },
                        modelsWithOwnKeys: { type: 'number' },
                        creditPackages: { type: 'number' },
                        flowSteps: { type: 'number' },
                        agentsPerSquad: { type: 'number' },
                    },
                },
                limits: {
                    type: 'object',
                    properties: {
                        agents: { type: 'number' },
                        squads: { type: 'number' },
                        contacts: { type: 'number' },
                        apiCalls: { type: 'number' },
                        storage: { type: 'number' },
                        integrations: { type: 'number' },
                        flows: { type: 'number' },
                        boards: { type: 'number' },
                        webchat: { type: 'number' },
                        modelsWithOwnKeys: { type: 'number' },
                        creditPackages: { type: 'number' },
                        flowSteps: { type: 'number' },
                        agentsPerSquad: { type: 'number' },
                    },
                },
                planName: { type: 'string' },
                usagePercentages: {
                    type: 'object',
                    additionalProperties: { type: 'number' },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'Workspace não encontrado',
    }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PlanLimitsController.prototype, "getUsageStats", null);
__decorate([
    (0, common_1.Post)('check-batch'),
    (0, swagger_1.ApiOperation)({
        summary: '🔒 Verificar múltiplas ações de uma vez',
        description: 'Verifica se múltiplas ações podem ser executadas simultaneamente',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Verificações realizadas com sucesso',
        schema: {
            type: 'object',
            properties: {
                results: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            action: { type: 'string' },
                            allowed: { type: 'boolean' },
                            message: { type: 'string' },
                        },
                    },
                },
                allAllowed: { type: 'boolean' },
                upgradeRequired: { type: 'boolean' },
                suggestedPlan: { type: 'string' },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PlanLimitsController.prototype, "checkBatchActions", null);
__decorate([
    (0, common_1.Get)('plans/limits'),
    (0, swagger_1.ApiOperation)({
        summary: '📋 Obter limites de todos os planos',
        description: 'Retorna os limites configurados para todos os planos disponíveis',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Limites dos planos obtidos com sucesso',
        schema: {
            type: 'object',
            additionalProperties: {
                type: 'object',
                properties: {
                    agents: { type: 'number' },
                    squads: { type: 'number' },
                    contacts: { type: 'number' },
                    apiCalls: { type: 'number' },
                    storage: { type: 'number' },
                    integrations: { type: 'number' },
                    flows: { type: 'number' },
                    boards: { type: 'number' },
                    webchat: { type: 'number' },
                    modelsWithOwnKeys: { type: 'number' },
                    creditPackages: { type: 'number' },
                    flowSteps: { type: 'number' },
                    agentsPerSquad: { type: 'number' },
                },
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PlanLimitsController.prototype, "getPlanLimits", null);
exports.PlanLimitsController = PlanLimitsController = PlanLimitsController_1 = __decorate([
    (0, swagger_1.ApiTags)('Plan Limits'),
    (0, common_1.Controller)('plan-limits'),
    __metadata("design:paramtypes", [plan_limits_service_1.PlanLimitsService])
], PlanLimitsController);
//# sourceMappingURL=plan-limits.controller.js.map