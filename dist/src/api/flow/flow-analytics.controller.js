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
exports.FlowAnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const flow_analytics_service_1 = require("./flow-analytics.service");
const flow_execution_tracker_service_1 = require("./flow-execution-tracker.service");
let FlowAnalyticsController = class FlowAnalyticsController {
    constructor(flowAnalytics, flowExecutionTracker) {
        this.flowAnalytics = flowAnalytics;
        this.flowExecutionTracker = flowExecutionTracker;
    }
    getFlowStats(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getFlowStats(flowId);
        });
    }
    getFlowExecutions(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getFlowExecutions(flowId);
        });
    }
    getOriginalFlowExecutions(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getOriginalFlowExecutions(flowId);
        });
    }
    getRunningExecutions(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getRunningExecutions(flowId);
        });
    }
    getExecutionsByPeriod(flowId, startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const start = new Date(startDate);
                const end = new Date(endDate);
                if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                    throw new common_1.BadRequestException('Datas inválidas');
                }
                return yield this.flowAnalytics.getExecutionsByPeriod(flowId, start, end);
            }
            catch (error) {
                throw new common_1.BadRequestException('Formato de data inválido');
            }
        });
    }
    getExecutionById(flowId, threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowExecutionTracker.getExecutionById(threadId);
        });
    }
    getExecutionEvents(flowId, threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getExecutionEvents(threadId);
        });
    }
    getRetriesForExecution(flowId, threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getRetriesForExecution(threadId);
        });
    }
    getNodeExecutionStats(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getNodeExecutionStats(flowId);
        });
    }
    getTopExecutedNodes(flowId, limit) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getTopExecutedNodes(flowId, limit || 10);
        });
    }
    getTopErrorNodes(flowId, limit) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getTopErrorNodes(flowId, limit || 10);
        });
    }
    getExecutionTimeline(flowId, days) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.flowAnalytics.getExecutionTimeline(flowId, days || 30);
        });
    }
};
exports.FlowAnalyticsController = FlowAnalyticsController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter estatísticas gerais do flow' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Estatísticas do flow',
        schema: {
            example: {
                total: 100,
                completed: 85,
                failed: 15,
                successRate: 85.0,
                averageDuration: 2500,
                totalRetries: 5,
                retrySuccessRate: 80.0,
            },
        },
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getFlowStats", null);
__decorate([
    (0, common_1.Get)('executions'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter todas as execuções do flow' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de execuções',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getFlowExecutions", null);
__decorate([
    (0, common_1.Get)('executions/original'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter execuções originais (sem retries)' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de execuções originais',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getOriginalFlowExecutions", null);
__decorate([
    (0, common_1.Get)('executions/running'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter execuções em andamento' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de execuções em andamento',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getRunningExecutions", null);
__decorate([
    (0, common_1.Get)('executions/period'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter execuções por período' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', description: 'Data inicial (ISO string)' }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', description: 'Data final (ISO string)' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de execuções no período',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getExecutionsByPeriod", null);
__decorate([
    (0, common_1.Get)('executions/:threadId'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter detalhes de uma execução específica' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiParam)({ name: 'threadId', description: 'ID da thread da execução' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Detalhes da execução',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Param)('threadId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getExecutionById", null);
__decorate([
    (0, common_1.Get)('executions/:threadId/events'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter eventos de uma execução específica' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiParam)({ name: 'threadId', description: 'ID da thread da execução' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de eventos da execução',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Param)('threadId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getExecutionEvents", null);
__decorate([
    (0, common_1.Get)('executions/:threadId/retries'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter retries de uma execução específica' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiParam)({
        name: 'threadId',
        description: 'ID da thread da execução original',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de retries da execução',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Param)('threadId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getRetriesForExecution", null);
__decorate([
    (0, common_1.Get)('nodes/stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter estatísticas de execução por nó' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Estatísticas por nó',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getNodeExecutionStats", null);
__decorate([
    (0, common_1.Get)('nodes/top-executed'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter top nós mais executados' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiQuery)({
        name: 'limit',
        description: 'Limite de resultados',
        required: false,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Top nós mais executados',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Query)('limit', new common_1.ParseIntPipe({ optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getTopExecutedNodes", null);
__decorate([
    (0, common_1.Get)('nodes/top-errors'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter nós com mais erros' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiQuery)({
        name: 'limit',
        description: 'Limite de resultados',
        required: false,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Nós com mais erros',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Query)('limit', new common_1.ParseIntPipe({ optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getTopErrorNodes", null);
__decorate([
    (0, common_1.Get)('timeline'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter timeline de execuções' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiQuery)({
        name: 'days',
        description: 'Número de dias para buscar',
        required: false,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Timeline de execuções',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Query)('days', new common_1.ParseIntPipe({ optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], FlowAnalyticsController.prototype, "getExecutionTimeline", null);
exports.FlowAnalyticsController = FlowAnalyticsController = __decorate([
    (0, swagger_1.ApiTags)('Flow Analytics'),
    (0, common_1.Controller)('flows/:flowId/analytics'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('api-key'),
    __metadata("design:paramtypes", [flow_analytics_service_1.FlowAnalytics,
        flow_execution_tracker_service_1.FlowExecutionTracker])
], FlowAnalyticsController);
//# sourceMappingURL=flow-analytics.controller.js.map