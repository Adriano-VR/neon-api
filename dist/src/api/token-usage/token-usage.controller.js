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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenUsageController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const token_usage_service_1 = require("../../services/token-usage.service");
const prisma_service_1 = require("../../prisma/prisma.service");
let TokenUsageController = class TokenUsageController {
    constructor(tokenUsageService, prisma) {
        this.tokenUsageService = tokenUsageService;
        this.prisma = prisma;
    }
    getUsageReport(req_1) {
        return __awaiter(this, arguments, void 0, function* (req, period = 'monthly', startDate, endDate, workspaceId) {
            try {
                const user = req.user;
                const targetWorkspaceId = workspaceId || user.workspaceId;
                if (!targetWorkspaceId) {
                    throw new common_1.BadRequestException('WorkspaceId é obrigatório');
                }
                const hasAccess = yield this.verifyWorkspaceAccess(user.id, targetWorkspaceId);
                if (!hasAccess) {
                    throw new common_1.BadRequestException('Acesso negado ao workspace');
                }
                const parsedStartDate = startDate ? new Date(startDate) : undefined;
                const parsedEndDate = endDate ? new Date(endDate) : undefined;
                const report = yield this.tokenUsageService.getUsageReport(targetWorkspaceId, period, parsedStartDate, parsedEndDate);
                return {
                    success: true,
                    data: report,
                };
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getCurrentUsage(req, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            try {
                const user = req.user;
                const targetWorkspaceId = workspaceId || user.workspaceId;
                if (!targetWorkspaceId) {
                    throw new common_1.BadRequestException('WorkspaceId é obrigatório');
                }
                if (!(user === null || user === void 0 ? void 0 : user.id)) {
                    throw new common_1.BadRequestException('User ID é obrigatório');
                }
                const hasAccess = yield this.verifyWorkspaceAccess(user.id, targetWorkspaceId);
                if (!hasAccess) {
                    throw new common_1.BadRequestException('Acesso negado ao workspace');
                }
                const now = new Date();
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: targetWorkspaceId },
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
                const planLimits = (_c = (_b = (_a = workspace === null || workspace === void 0 ? void 0 : workspace.subscription) === null || _a === void 0 ? void 0 : _a.price) === null || _b === void 0 ? void 0 : _b.product) === null || _c === void 0 ? void 0 : _c.planLimits;
                const defaultReport = {
                    aggregations: [],
                    limits: planLimits,
                    summary: {
                        totalTokens: 0,
                        totalCost: 0,
                        totalRequests: 0,
                    },
                };
                try {
                    const [monthlyReport, dailyReport] = yield Promise.all([
                        this.tokenUsageService.getUsageReport(targetWorkspaceId, 'monthly', startOfMonth),
                        this.tokenUsageService.getUsageReport(targetWorkspaceId, 'daily', startOfDay),
                    ]);
                    return {
                        success: true,
                        data: {
                            monthly: monthlyReport,
                            daily: dailyReport,
                            timestamp: new Date().toISOString(),
                        },
                    };
                }
                catch (error) {
                    console.log('⚠️ Não foi possível buscar relatórios de uso, retornando dados vazios:', error.message);
                    return {
                        success: true,
                        data: {
                            monthly: defaultReport,
                            daily: defaultReport,
                            timestamp: new Date().toISOString(),
                        },
                    };
                }
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getUsageLimits(req, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                const targetWorkspaceId = workspaceId || user.workspaceId;
                if (!targetWorkspaceId) {
                    throw new common_1.BadRequestException('WorkspaceId é obrigatório');
                }
                const hasAccess = yield this.verifyWorkspaceAccess(user.id, targetWorkspaceId);
                if (!hasAccess) {
                    throw new common_1.BadRequestException('Acesso negado ao workspace');
                }
                const limitCheck = yield this.tokenUsageService.checkUsageLimits(targetWorkspaceId, user.id);
                return {
                    success: true,
                    data: {
                        limits: limitCheck.limits,
                        allowed: limitCheck.allowed,
                        reason: limitCheck.reason,
                        currentUsage: limitCheck.currentUsage,
                    },
                };
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getUsageAlerts(req, workspaceId, status) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                const targetWorkspaceId = workspaceId || user.workspaceId;
                if (!targetWorkspaceId) {
                    throw new common_1.BadRequestException('WorkspaceId é obrigatório');
                }
                const hasAccess = yield this.verifyWorkspaceAccess(user.id, targetWorkspaceId);
                if (!hasAccess) {
                    throw new common_1.BadRequestException('Acesso negado ao workspace');
                }
                const alerts = yield this.getWorkspaceAlerts(targetWorkspaceId, status);
                return {
                    success: true,
                    data: alerts,
                };
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getUsageByAgent(req_1, workspaceId_1) {
        return __awaiter(this, arguments, void 0, function* (req, workspaceId, period = 'monthly', startDate, endDate) {
            try {
                const user = req.user;
                const targetWorkspaceId = workspaceId || user.workspaceId;
                if (!targetWorkspaceId) {
                    throw new common_1.BadRequestException('WorkspaceId é obrigatório');
                }
                const hasAccess = yield this.verifyWorkspaceAccess(user.id, targetWorkspaceId);
                if (!hasAccess) {
                    throw new common_1.BadRequestException('Acesso negado ao workspace');
                }
                const parsedStartDate = startDate ? new Date(startDate) : undefined;
                const parsedEndDate = endDate ? new Date(endDate) : undefined;
                const agentUsage = yield this.getUsageByAgentReport(targetWorkspaceId, period, parsedStartDate, parsedEndDate);
                return {
                    success: true,
                    data: agentUsage,
                };
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getUsageByUser(req_1, workspaceId_1) {
        return __awaiter(this, arguments, void 0, function* (req, workspaceId, period = 'monthly', startDate, endDate) {
            try {
                const user = req.user;
                const targetWorkspaceId = workspaceId || user.workspaceId;
                if (!targetWorkspaceId) {
                    throw new common_1.BadRequestException('WorkspaceId é obrigatório');
                }
                const hasAccess = yield this.verifyWorkspaceAccess(user.id, targetWorkspaceId);
                if (!hasAccess) {
                    throw new common_1.BadRequestException('Acesso negado ao workspace');
                }
                const parsedStartDate = startDate ? new Date(startDate) : undefined;
                const parsedEndDate = endDate ? new Date(endDate) : undefined;
                const userUsage = yield this.getUsageByUserReport(targetWorkspaceId, period, parsedStartDate, parsedEndDate);
                return {
                    success: true,
                    data: userUsage,
                };
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    verifyWorkspaceAccess(userId, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const member = yield this.prisma.workspaceMember.findFirst({
                    where: {
                        profileId: userId,
                        workspaceId,
                        status: 'ACTIVE',
                    },
                });
                return !!member;
            }
            catch (error) {
                return false;
            }
        });
    }
    getWorkspaceAlerts(workspaceId, status) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const whereClause = { workspaceId };
                if (status) {
                    whereClause.status = status;
                }
                const alerts = yield this.prisma.usageLimitAlert.findMany({
                    where: whereClause,
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                });
                return alerts;
            }
            catch (error) {
                throw error;
            }
        });
    }
    getUsageByAgentReport(workspaceId, period, startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const whereClause = {
                    workspaceId,
                    period,
                    agentId: { not: null },
                };
                if (startDate || endDate) {
                    whereClause.periodStart = {};
                    if (startDate)
                        whereClause.periodStart.gte = startDate;
                    if (endDate)
                        whereClause.periodStart.lte = endDate;
                }
                const agentUsage = yield this.prisma.tokenUsageAggregation.findMany({
                    where: whereClause,
                    include: {
                        agent: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                    orderBy: [{ totalTokens: 'desc' }, { periodStart: 'desc' }],
                });
                return agentUsage;
            }
            catch (error) {
                throw error;
            }
        });
    }
    getUsageByUserReport(workspaceId, period, startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const whereClause = {
                    workspaceId,
                    period,
                    userId: { not: null },
                };
                if (startDate || endDate) {
                    whereClause.periodStart = {};
                    if (startDate)
                        whereClause.periodStart.gte = startDate;
                    if (endDate)
                        whereClause.periodStart.lte = endDate;
                }
                const userUsage = yield this.prisma.tokenUsageAggregation.findMany({
                    where: whereClause,
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: [{ totalTokens: 'desc' }, { periodStart: 'desc' }],
                });
                return userUsage;
            }
            catch (error) {
                throw error;
            }
        });
    }
};
exports.TokenUsageController = TokenUsageController;
__decorate([
    (0, common_1.Get)('report'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('period')),
    __param(2, (0, common_1.Query)('startDate')),
    __param(3, (0, common_1.Query)('endDate')),
    __param(4, (0, common_1.Query)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], TokenUsageController.prototype, "getUsageReport", null);
__decorate([
    (0, common_1.Get)('current-usage'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TokenUsageController.prototype, "getCurrentUsage", null);
__decorate([
    (0, common_1.Get)('limits'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TokenUsageController.prototype, "getUsageLimits", null);
__decorate([
    (0, common_1.Get)('alerts'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('workspaceId')),
    __param(2, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TokenUsageController.prototype, "getUsageAlerts", null);
__decorate([
    (0, common_1.Get)('usage-by-agent'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('workspaceId')),
    __param(2, (0, common_1.Query)('period')),
    __param(3, (0, common_1.Query)('startDate')),
    __param(4, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], TokenUsageController.prototype, "getUsageByAgent", null);
__decorate([
    (0, common_1.Get)('usage-by-user'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('workspaceId')),
    __param(2, (0, common_1.Query)('period')),
    __param(3, (0, common_1.Query)('startDate')),
    __param(4, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], TokenUsageController.prototype, "getUsageByUser", null);
exports.TokenUsageController = TokenUsageController = __decorate([
    (0, common_1.Controller)('token-usage'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [token_usage_service_1.TokenUsageService,
        prisma_service_1.PrismaService])
], TokenUsageController);
//# sourceMappingURL=token-usage.controller.js.map