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
exports.FlowExecutionController = exports.TrackNodeExecutionDto = exports.ExecuteFlowDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const flow_execution_tracker_service_1 = require("./flow-execution-tracker.service");
class ExecuteFlowDto {
}
exports.ExecuteFlowDto = ExecuteFlowDto;
class TrackNodeExecutionDto {
}
exports.TrackNodeExecutionDto = TrackNodeExecutionDto;
let FlowExecutionController = class FlowExecutionController {
    constructor(flowExecutionTracker) {
        this.flowExecutionTracker = flowExecutionTracker;
    }
    startFlowExecution(flowId, executeFlowDto) {
        return __awaiter(this, void 0, void 0, function* () {
            const thread = yield this.flowExecutionTracker.startFlowExecution(flowId);
            if (executeFlowDto.input || executeFlowDto.metadata) {
                yield this.flowExecutionTracker.updateExecutionMetadata(thread.id, Object.assign({ input: executeFlowDto.input }, executeFlowDto.metadata));
            }
            return {
                threadId: thread.id,
                flowId: thread.flowId,
                status: thread.status,
                startTime: thread.startTime,
                message: 'Flow execution started successfully',
            };
        });
    }
    retryFlowExecution(flowId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!body.originalThreadId) {
                throw new common_1.BadRequestException('originalThreadId is required');
            }
            const retryThread = yield this.flowExecutionTracker.retryFlowExecution(flowId, body.originalThreadId);
            return {
                threadId: retryThread.id,
                flowId: retryThread.flowId,
                status: retryThread.status,
                startTime: retryThread.startTime,
                originalThreadId: body.originalThreadId,
                message: 'Flow retry created successfully',
            };
        });
    }
    completeFlowExecution(flowId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!body.threadId || !body.status) {
                throw new common_1.BadRequestException('threadId and status are required');
            }
            yield this.flowExecutionTracker.completeFlowExecution(body.threadId, body.status);
            return {
                threadId: body.threadId,
                status: body.status,
                message: 'Flow execution completed successfully',
            };
        });
    }
    trackNodeExecution(flowId, trackNodeDto) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!trackNodeDto.threadId) {
                throw new common_1.BadRequestException('threadId is required');
            }
            const nodeData = {
                nodeId: trackNodeDto.nodeId,
                nodeType: trackNodeDto.nodeType,
                input: trackNodeDto.input,
                output: trackNodeDto.output,
                duration: trackNodeDto.duration,
                status: trackNodeDto.status,
            };
            const dialog = yield this.flowExecutionTracker.trackNodeExecution(trackNodeDto.threadId, nodeData);
            return {
                dialogId: dialog.id,
                nodeId: trackNodeDto.nodeId,
                status: trackNodeDto.status,
                duration: trackNodeDto.duration,
                message: 'Node execution tracked successfully',
            };
        });
    }
    completeSpecificExecution(flowId, threadId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!body.status) {
                throw new common_1.BadRequestException('status is required');
            }
            yield this.flowExecutionTracker.completeFlowExecution(threadId, body.status);
            return {
                threadId,
                status: body.status,
                message: 'Flow execution completed successfully',
            };
        });
    }
};
exports.FlowExecutionController = FlowExecutionController;
__decorate([
    (0, common_1.Post)('start'),
    (0, swagger_1.ApiOperation)({ summary: 'Iniciar execução de um flow' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Execução iniciada',
        schema: {
            example: {
                id: 'thread-uuid',
                flowId: 'flow-uuid',
                type: 'flow',
                status: 'running',
                startTime: '2024-01-01T00:00:00.000Z',
                context: 'Flow Execution: flow-uuid',
                isActive: true,
            },
        },
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ExecuteFlowDto]),
    __metadata("design:returntype", Promise)
], FlowExecutionController.prototype, "startFlowExecution", null);
__decorate([
    (0, common_1.Post)('retry'),
    (0, swagger_1.ApiOperation)({ summary: 'Criar retry de uma execução falhada' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Retry criado',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], FlowExecutionController.prototype, "retryFlowExecution", null);
__decorate([
    (0, common_1.Post)('complete'),
    (0, swagger_1.ApiOperation)({ summary: 'Finalizar execução de um flow' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Execução finalizada',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], FlowExecutionController.prototype, "completeFlowExecution", null);
__decorate([
    (0, common_1.Post)('track-node'),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar execução de um nó' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Execução do nó registrada',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], FlowExecutionController.prototype, "trackNodeExecution", null);
__decorate([
    (0, common_1.Post)(':threadId/complete'),
    (0, swagger_1.ApiOperation)({ summary: 'Finalizar execução específica por thread ID' }),
    (0, swagger_1.ApiParam)({ name: 'flowId', description: 'ID do flow' }),
    (0, swagger_1.ApiParam)({ name: 'threadId', description: 'ID da thread da execução' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Execução finalizada',
    }),
    __param(0, (0, common_1.Param)('flowId')),
    __param(1, (0, common_1.Param)('threadId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], FlowExecutionController.prototype, "completeSpecificExecution", null);
exports.FlowExecutionController = FlowExecutionController = __decorate([
    (0, swagger_1.ApiTags)('Flow Execution'),
    (0, common_1.Controller)('flows/:flowId/execute'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('api-key'),
    __metadata("design:paramtypes", [flow_execution_tracker_service_1.FlowExecutionTracker])
], FlowExecutionController);
//# sourceMappingURL=flow-execution.controller.js.map