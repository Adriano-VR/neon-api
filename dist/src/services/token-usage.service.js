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
var TokenUsageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenUsageService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const MODEL_PRICING = {
    'gpt-4': {
        inputTokenPrice: 0.03,
        outputTokenPrice: 0.06,
        provider: 'openai',
    },
    'gpt-4-turbo': {
        inputTokenPrice: 0.01,
        outputTokenPrice: 0.03,
        provider: 'openai',
    },
    'gpt-3.5-turbo': {
        inputTokenPrice: 0.0015,
        outputTokenPrice: 0.002,
        provider: 'openai',
    },
    'claude-3-opus': {
        inputTokenPrice: 0.015,
        outputTokenPrice: 0.075,
        provider: 'anthropic',
    },
    'claude-3-sonnet': {
        inputTokenPrice: 0.003,
        outputTokenPrice: 0.015,
        provider: 'anthropic',
    },
    'claude-3-haiku': {
        inputTokenPrice: 0.00025,
        outputTokenPrice: 0.00125,
        provider: 'anthropic',
    },
};
let TokenUsageService = TokenUsageService_1 = class TokenUsageService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(TokenUsageService_1.name);
    }
    calculateTokens(text, model) {
        if (!text)
            return 0;
        let tokensPerChar = 0.25;
        if (model === null || model === void 0 ? void 0 : model.includes('claude')) {
            tokensPerChar = 0.2;
        }
        return Math.ceil(text.length * tokensPerChar);
    }
    calculateCost(inputTokens, outputTokens, model) {
        const pricing = MODEL_PRICING[model];
        if (!pricing) {
            this.logger.warn(`🟡 Modelo ${model} não encontrado na tabela de preços`);
            return 0;
        }
        const inputCost = (inputTokens / 1000) * pricing.inputTokenPrice;
        const outputCost = (outputTokens / 1000) * pricing.outputTokenPrice;
        return inputCost + outputCost;
    }
    recordTokenUsage(_a) {
        return __awaiter(this, arguments, void 0, function* ({ workspaceId, userId, agentId, threadId, dialogId, inputTokens, outputTokens, model, provider, metadata = {}, }) {
            try {
                const totalTokens = inputTokens + outputTokens;
                const estimatedCost = model
                    ? this.calculateCost(inputTokens, outputTokens, model)
                    : 0;
                const tokenUsage = yield this.prisma.tokenUsage.create({
                    data: {
                        workspaceId,
                        userId,
                        agentId,
                        threadId,
                        dialogId,
                        inputTokens,
                        outputTokens,
                        totalTokens,
                        estimatedCost,
                        model,
                        provider,
                        metadata,
                        usageDate: new Date(),
                    },
                });
                this.logger.log(`💰 Token usage registrado`, {
                    id: tokenUsage.id,
                    workspaceId,
                    userId,
                    agentId,
                    inputTokens,
                    outputTokens,
                    totalTokens,
                    estimatedCost,
                    model,
                });
                this.updateAggregations(workspaceId, userId, agentId).catch((error) => {
                    this.logger.error('❌ Erro ao atualizar agregações:', error);
                });
                return tokenUsage;
            }
            catch (error) {
                this.logger.error('❌ Erro ao registrar uso de tokens:', error);
                throw error;
            }
        });
    }
    checkUsageLimits(workspaceId_1, userId_1) {
        return __awaiter(this, arguments, void 0, function* (workspaceId, userId, requestTokens = 0) {
            var _a, _b, _c;
            try {
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: workspaceId },
                    include: {
                        subscription: {
                            include: {
                                price: {
                                    include: {
                                        product: {
                                            include: {
                                                planLimits: true,
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                });
                if (!((_c = (_b = (_a = workspace === null || workspace === void 0 ? void 0 : workspace.subscription) === null || _a === void 0 ? void 0 : _a.price) === null || _b === void 0 ? void 0 : _b.product) === null || _c === void 0 ? void 0 : _c.planLimits)) {
                    return { allowed: true };
                }
                const limits = workspace.subscription.price.product.planLimits;
                const now = new Date();
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                if (limits.monthlyTokenLimit) {
                    const monthlyUsage = yield this.getUsageAggregation(workspaceId, 'monthly', startOfMonth);
                    if (monthlyUsage.totalTokens + requestTokens >
                        limits.monthlyTokenLimit) {
                        yield this.createUsageLimitAlert(workspaceId, userId, 'monthly_tokens', monthlyUsage.totalTokens, limits.monthlyTokenLimit);
                        return {
                            allowed: false,
                            reason: 'Limite mensal de tokens atingido',
                            currentUsage: monthlyUsage,
                            limits,
                        };
                    }
                }
                if (limits.dailyTokenLimit) {
                    const dailyUsage = yield this.getUsageAggregation(workspaceId, 'daily', startOfDay);
                    if (dailyUsage.totalTokens + requestTokens > limits.dailyTokenLimit) {
                        yield this.createUsageLimitAlert(workspaceId, userId, 'daily_tokens', dailyUsage.totalTokens, limits.dailyTokenLimit);
                        return {
                            allowed: false,
                            reason: 'Limite diário de tokens atingido',
                            currentUsage: dailyUsage,
                            limits,
                        };
                    }
                }
                if (limits.maxTokensPerRequest &&
                    requestTokens > limits.maxTokensPerRequest) {
                    return {
                        allowed: false,
                        reason: 'Limite de tokens por requisição atingido',
                        limits,
                    };
                }
                return { allowed: true, limits };
            }
            catch (error) {
                this.logger.error('❌ Erro ao verificar limites:', error);
                return { allowed: true };
            }
        });
    }
    getUsageAggregation(workspaceId, period, periodStart) {
        return __awaiter(this, void 0, void 0, function* () {
            const periodEnd = new Date(periodStart);
            if (period === 'daily') {
                periodEnd.setDate(periodEnd.getDate() + 1);
            }
            else {
                periodEnd.setMonth(periodEnd.getMonth() + 1);
            }
            let aggregation = yield this.prisma.tokenUsageAggregation.findFirst({
                where: {
                    workspaceId,
                    period,
                    periodStart,
                },
            });
            if (!aggregation) {
                const usage = yield this.prisma.tokenUsage.aggregate({
                    where: {
                        workspaceId,
                        usageDate: {
                            gte: periodStart,
                            lt: periodEnd,
                        },
                    },
                    _sum: {
                        totalTokens: true,
                        inputTokens: true,
                        outputTokens: true,
                        estimatedCost: true,
                    },
                    _count: true,
                });
                aggregation = yield this.prisma.tokenUsageAggregation.create({
                    data: {
                        workspaceId,
                        period,
                        periodStart,
                        periodEnd,
                        totalTokens: usage._sum.totalTokens || 0,
                        totalInputTokens: usage._sum.inputTokens || 0,
                        totalOutputTokens: usage._sum.outputTokens || 0,
                        totalCost: usage._sum.estimatedCost || 0,
                        requestCount: usage._count || 0,
                    },
                });
            }
            return aggregation;
        });
    }
    updateAggregations(workspaceId, userId, agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            yield this.updateSingleAggregation(workspaceId, 'monthly', startOfMonth);
            yield this.updateSingleAggregation(workspaceId, 'daily', startOfDay);
            yield this.updateSingleAggregation(workspaceId, 'monthly', startOfMonth, userId);
            yield this.updateSingleAggregation(workspaceId, 'monthly', startOfMonth, undefined, agentId);
        });
    }
    updateSingleAggregation(workspaceId, period, periodStart, userId, agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            const periodEnd = new Date(periodStart);
            if (period === 'daily') {
                periodEnd.setDate(periodEnd.getDate() + 1);
            }
            else {
                periodEnd.setMonth(periodEnd.getMonth() + 1);
            }
            const whereClause = {
                workspaceId,
                usageDate: {
                    gte: periodStart,
                    lt: periodEnd,
                },
            };
            if (userId)
                whereClause.userId = userId;
            if (agentId)
                whereClause.agentId = agentId;
            const usage = yield this.prisma.tokenUsage.aggregate({
                where: whereClause,
                _sum: {
                    totalTokens: true,
                    inputTokens: true,
                    outputTokens: true,
                    estimatedCost: true,
                },
                _count: true,
            });
            const whereCondition = {
                workspaceId,
                period,
                periodStart,
            };
            if (userId) {
                whereCondition.userId = userId;
            }
            else {
                whereCondition.userId = null;
            }
            if (agentId) {
                whereCondition.agentId = agentId;
            }
            else {
                whereCondition.agentId = null;
            }
            const existingAggregation = yield this.prisma.tokenUsageAggregation.findFirst({
                where: whereCondition,
            });
            if (existingAggregation) {
                yield this.prisma.tokenUsageAggregation.update({
                    where: { id: existingAggregation.id },
                    data: {
                        totalTokens: usage._sum.totalTokens || 0,
                        totalInputTokens: usage._sum.inputTokens || 0,
                        totalOutputTokens: usage._sum.outputTokens || 0,
                        totalCost: usage._sum.estimatedCost || 0,
                        requestCount: usage._count || 0,
                        updatedAt: new Date(),
                    },
                });
            }
            else {
                yield this.prisma.tokenUsageAggregation.create({
                    data: {
                        workspaceId,
                        userId: userId || null,
                        agentId: agentId || null,
                        period,
                        periodStart,
                        periodEnd,
                        totalTokens: usage._sum.totalTokens || 0,
                        totalInputTokens: usage._sum.inputTokens || 0,
                        totalOutputTokens: usage._sum.outputTokens || 0,
                        totalCost: usage._sum.estimatedCost || 0,
                        requestCount: usage._count || 0,
                    },
                });
            }
        });
    }
    createUsageLimitAlert(workspaceId, userId, limitType, currentUsage, limitValue) {
        return __awaiter(this, void 0, void 0, function* () {
            const usagePercentage = (currentUsage / limitValue) * 100;
            const status = usagePercentage >= 100 ? client_1.LimitStatus.EXCEEDED : client_1.LimitStatus.WARNING;
            const now = new Date();
            const periodStart = limitType.includes('monthly')
                ? new Date(now.getFullYear(), now.getMonth(), 1)
                : new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const periodEnd = new Date(periodStart);
            if (limitType.includes('monthly')) {
                periodEnd.setMonth(periodEnd.getMonth() + 1);
            }
            else {
                periodEnd.setDate(periodEnd.getDate() + 1);
            }
            const existingAlert = yield this.prisma.usageLimitAlert.findFirst({
                where: {
                    workspaceId,
                    userId,
                    limitType,
                    periodStart,
                },
            });
            if (existingAlert) {
                yield this.prisma.usageLimitAlert.update({
                    where: { id: existingAlert.id },
                    data: {
                        currentUsage,
                        usagePercentage,
                        status,
                        updatedAt: new Date(),
                    },
                });
            }
            else {
                yield this.prisma.usageLimitAlert.create({
                    data: {
                        workspaceId,
                        userId,
                        limitType,
                        status,
                        currentUsage,
                        limitValue,
                        usagePercentage,
                        periodStart,
                        periodEnd,
                    },
                });
            }
        });
    }
    getUsageReport(workspaceId_1) {
        return __awaiter(this, arguments, void 0, function* (workspaceId, period = 'monthly', startDate, endDate) {
            var _a, _b, _c;
            try {
                const now = new Date();
                const defaultStart = period === 'monthly'
                    ? new Date(now.getFullYear(), now.getMonth(), 1)
                    : new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const whereClause = {
                    workspaceId,
                    period,
                };
                if (startDate || endDate) {
                    whereClause.periodStart = {};
                    if (startDate)
                        whereClause.periodStart.gte = startDate;
                    if (endDate)
                        whereClause.periodStart.lte = endDate;
                }
                else {
                    whereClause.periodStart = defaultStart;
                }
                const aggregations = yield this.prisma.tokenUsageAggregation.findMany({
                    where: whereClause,
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                        agent: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                    orderBy: {
                        periodStart: 'desc',
                    },
                });
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: workspaceId },
                    include: {
                        subscription: {
                            include: {
                                price: {
                                    include: {
                                        product: {
                                            include: {
                                                planLimits: true,
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                });
                return {
                    aggregations,
                    limits: ((_c = (_b = (_a = workspace === null || workspace === void 0 ? void 0 : workspace.subscription) === null || _a === void 0 ? void 0 : _a.price) === null || _b === void 0 ? void 0 : _b.product) === null || _c === void 0 ? void 0 : _c.planLimits) || null,
                    summary: {
                        totalTokens: aggregations.reduce((sum, agg) => sum + agg.totalTokens, 0),
                        totalCost: aggregations.reduce((sum, agg) => sum + agg.totalCost, 0),
                        totalRequests: aggregations.reduce((sum, agg) => sum + agg.requestCount, 0),
                    },
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao buscar relatório de uso para workspace ${workspaceId}:`, error);
                return {
                    aggregations: [],
                    limits: null,
                    summary: {
                        totalTokens: 0,
                        totalCost: 0,
                        totalRequests: 0,
                    },
                };
            }
        });
    }
};
exports.TokenUsageService = TokenUsageService;
exports.TokenUsageService = TokenUsageService = TokenUsageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TokenUsageService);
//# sourceMappingURL=token-usage.service.js.map