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
var FlowAnalytics_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlowAnalytics = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let FlowAnalytics = FlowAnalytics_1 = class FlowAnalytics {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(FlowAnalytics_1.name);
    }
    getFlowStats(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📊 Gerando estatísticas para flow: ${flowId}`);
            const executions = yield this.prisma.thread.findMany({
                where: {
                    flowId,
                    type: 'GENERIC',
                    endTime: { not: null },
                },
                select: {
                    status: true,
                    duration: true,
                    metadata: true,
                },
            });
            const originalExecutions = executions.filter((e) => { var _a; return !((_a = e.metadata) === null || _a === void 0 ? void 0 : _a.isRetry); });
            const retryExecutions = executions.filter((e) => { var _a; return (_a = e.metadata) === null || _a === void 0 ? void 0 : _a.isRetry; });
            const total = originalExecutions.length;
            const completed = originalExecutions.filter((e) => e.status === 'COMPLETED').length;
            const failed = originalExecutions.filter((e) => e.status === 'FAILED').length;
            const avgDuration = total > 0
                ? originalExecutions.reduce((sum, e) => sum + (e.duration || 0), 0) /
                    total
                : 0;
            const retrySuccessRate = retryExecutions.length > 0
                ? (retryExecutions.filter((e) => e.status === 'COMPLETED').length /
                    retryExecutions.length) *
                    100
                : 0;
            const stats = {
                total,
                completed,
                failed,
                successRate: total > 0 ? (completed / total) * 100 : 0,
                averageDuration: avgDuration,
                totalRetries: retryExecutions.length,
                retrySuccessRate,
            };
            this.logger.log(`✅ Estatísticas geradas: ${JSON.stringify(stats)}`);
            return stats;
        });
    }
    getFlowExecutions(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📋 Buscando execuções do flow: ${flowId}`);
            return yield this.prisma.thread.findMany({
                where: {
                    flowId,
                    type: 'GENERIC',
                },
                orderBy: { startTime: 'desc' },
                include: {
                    flow: true,
                },
            });
        });
    }
    getOriginalFlowExecutions(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📋 Buscando execuções originais do flow: ${flowId}`);
            return yield this.prisma.thread.findMany({
                where: {
                    flowId,
                    type: 'GENERIC',
                    metadata: {
                        path: ['isRetry'],
                        equals: false,
                    },
                },
                orderBy: { startTime: 'desc' },
                include: {
                    flow: true,
                },
            });
        });
    }
    getRetriesForExecution(originalThreadId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 Buscando retries para execução: ${originalThreadId}`);
            return yield this.prisma.thread.findMany({
                where: {
                    metadata: {
                        path: ['originalThreadId'],
                        equals: originalThreadId,
                    },
                },
                orderBy: { startTime: 'asc' },
                include: {
                    flow: true,
                },
            });
        });
    }
    getExecutionEvents(threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📊 Buscando eventos da execução: ${threadId}`);
            return yield this.prisma.dialog.findMany({
                where: {
                    threadId,
                    content: { path: ['type'], equals: 'flow_event' },
                },
                orderBy: { timestamp: 'asc' },
            });
        });
    }
    getNodeExecutionStats(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📊 Gerando estatísticas por nó para flow: ${flowId}`);
            const executions = yield this.prisma.thread.findMany({
                where: {
                    flowId,
                    type: 'GENERIC',
                },
                select: { id: true },
            });
            const threadIds = executions.map((e) => e.id);
            const nodeEvents = yield this.prisma.dialog.findMany({
                where: {
                    threadId: { in: threadIds },
                    content: { path: ['type'], equals: 'flow_event' },
                },
                select: {
                    content: true,
                    metadata: true,
                    timestamp: true,
                },
            });
            const nodeStats = new Map();
            nodeEvents.forEach((event) => {
                var _a, _b, _c;
                const nodeId = (_a = event.metadata) === null || _a === void 0 ? void 0 : _a.nodeId;
                const nodeType = (_b = event.metadata) === null || _b === void 0 ? void 0 : _b.nodeType;
                const payload = (_c = event.content) === null || _c === void 0 ? void 0 : _c.payload;
                if (!nodeId || !payload)
                    return;
                if (!nodeStats.has(nodeId)) {
                    nodeStats.set(nodeId, {
                        nodeId,
                        nodeType: nodeType || 'unknown',
                        executionCount: 0,
                        successCount: 0,
                        errorCount: 0,
                        averageDuration: 0,
                        lastExecutedAt: event.timestamp || new Date(),
                    });
                }
                const stats = nodeStats.get(nodeId);
                stats.executionCount++;
                if (payload.status === 'success') {
                    stats.successCount++;
                }
                else if (payload.status === 'ERROR') {
                    stats.errorCount++;
                }
                const duration = payload.duration || 0;
                const totalDuration = stats.averageDuration * (stats.executionCount - 1) + duration;
                stats.averageDuration = totalDuration / stats.executionCount;
                if (event.timestamp && event.timestamp > stats.lastExecutedAt) {
                    stats.lastExecutedAt = event.timestamp;
                }
            });
            return Array.from(nodeStats.values());
        });
    }
    getExecutionTimeline(flowId_1) {
        return __awaiter(this, arguments, void 0, function* (flowId, days = 30) {
            this.logger.log(`📈 Gerando timeline de execuções para flow: ${flowId} (${days} dias)`);
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);
            const executions = yield this.prisma.thread.findMany({
                where: {
                    flowId,
                    type: 'GENERIC',
                    startTime: { gte: startDate },
                },
                select: {
                    id: true,
                    startTime: true,
                    endTime: true,
                    duration: true,
                    status: true,
                    metadata: true,
                    _count: {
                        select: {
                            dialogs: {
                                where: {
                                    content: { path: ['type'], equals: 'flow_event' },
                                },
                            },
                        },
                    },
                },
                orderBy: { startTime: 'desc' },
            });
            return executions.map((exec) => {
                var _a;
                return ({
                    threadId: exec.id,
                    startTime: exec.startTime,
                    endTime: exec.endTime,
                    duration: exec.duration || 0,
                    status: exec.status || 'unknown',
                    nodeCount: exec._count.dialogs,
                    isRetry: ((_a = exec.metadata) === null || _a === void 0 ? void 0 : _a.isRetry) || false,
                });
            });
        });
    }
    getRunningExecutions(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🏃 Buscando execuções em andamento do flow: ${flowId}`);
            return yield this.prisma.thread.findMany({
                where: {
                    flowId,
                    type: 'GENERIC',
                    status: 'RUNNING',
                },
                orderBy: { startTime: 'desc' },
                include: {
                    flow: true,
                },
            });
        });
    }
    getExecutionsByPeriod(flowId, startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📅 Buscando execuções do flow: ${flowId} entre ${startDate} e ${endDate}`);
            return yield this.prisma.thread.findMany({
                where: {
                    flowId,
                    type: 'GENERIC',
                    startTime: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                orderBy: { startTime: 'desc' },
                include: {
                    flow: true,
                },
            });
        });
    }
    getTopExecutedNodes(flowId_1) {
        return __awaiter(this, arguments, void 0, function* (flowId, limit = 10) {
            this.logger.log(`🏆 Buscando top ${limit} nós mais executados do flow: ${flowId}`);
            const nodeStats = yield this.getNodeExecutionStats(flowId);
            return nodeStats
                .sort((a, b) => b.executionCount - a.executionCount)
                .slice(0, limit);
        });
    }
    getTopErrorNodes(flowId_1) {
        return __awaiter(this, arguments, void 0, function* (flowId, limit = 10) {
            this.logger.log(`❌ Buscando top ${limit} nós com mais erros do flow: ${flowId}`);
            const nodeStats = yield this.getNodeExecutionStats(flowId);
            return nodeStats
                .filter((node) => node.errorCount > 0)
                .sort((a, b) => b.errorCount - a.errorCount)
                .slice(0, limit);
        });
    }
};
exports.FlowAnalytics = FlowAnalytics;
exports.FlowAnalytics = FlowAnalytics = FlowAnalytics_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FlowAnalytics);
//# sourceMappingURL=flow-analytics.service.js.map