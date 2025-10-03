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
var FlowExecutionTracker_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlowExecutionTracker = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let FlowExecutionTracker = FlowExecutionTracker_1 = class FlowExecutionTracker {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(FlowExecutionTracker_1.name);
    }
    startFlowExecution(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🚀 Iniciando execução do flow: ${flowId}`);
            const thread = yield this.prisma.thread.create({
                data: {
                    flowId,
                    type: 'GENERIC',
                    status: 'RUNNING',
                    startTime: new Date(),
                    context: `Flow Execution: ${flowId}`,
                    metadata: {
                        flowId,
                        executionType: 'flow',
                        retryCount: 0,
                        attemptNumber: 1,
                        startTime: new Date().toISOString(),
                    },
                },
            });
            this.logger.log(`✅ Thread criada para execução: ${thread.id}`);
            return thread;
        });
    }
    retryFlowExecution(flowId, originalThreadId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.logger.log(`🔄 Criando retry para flow: ${flowId}, thread original: ${originalThreadId}`);
            const originalThread = yield this.prisma.thread.findUnique({
                where: { id: originalThreadId },
            });
            if (!originalThread) {
                throw new Error('Original execution not found');
            }
            const retryCount = (((_a = originalThread.metadata) === null || _a === void 0 ? void 0 : _a.retryCount) || 0) + 1;
            const attemptNumber = (((_b = originalThread.metadata) === null || _b === void 0 ? void 0 : _b.attemptNumber) || 1) + 1;
            const retryThread = yield this.prisma.thread.create({
                data: {
                    flowId,
                    type: 'GENERIC',
                    status: 'RUNNING',
                    startTime: new Date(),
                    context: `Flow Retry: ${flowId} (Attempt ${attemptNumber})`,
                    metadata: {
                        flowId,
                        executionType: 'flow',
                        retryCount,
                        attemptNumber,
                        originalThreadId,
                        parentExecutionId: originalThread.id,
                        startTime: new Date().toISOString(),
                        isRetry: true,
                    },
                },
            });
            this.logger.log(`✅ Retry thread criada: ${retryThread.id}`);
            return retryThread;
        });
    }
    completeFlowExecution(threadId, status) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🏁 Finalizando execução: ${threadId} com status: ${status}`);
            const endTime = new Date();
            yield this.prisma.thread.update({
                where: { id: threadId },
                data: {
                    status: status === 'failed' ? 'FAILED' : status,
                    endTime,
                    duration: yield this.calculateDuration(threadId, endTime),
                    metadata: Object.assign(Object.assign({}, (yield this.getCurrentMetadata(threadId))), { endTime: endTime.toISOString(), finalStatus: status, duration: yield this.calculateDuration(threadId, endTime) }),
                },
            });
            this.logger.log(`✅ Execução finalizada: ${threadId}`);
        });
    }
    trackNodeExecution(threadId, nodeData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📊 Registrando execução do nó: ${nodeData.nodeId} na thread: ${threadId}`);
            const dialog = yield this.prisma.dialog.create({
                data: {
                    threadId,
                    sessionId: threadId,
                    sender: {
                        entity: 'flow_node',
                        identifier: nodeData.nodeId,
                        type: nodeData.nodeType,
                        name: `Node ${nodeData.nodeId}`,
                    },
                    destination: {
                        entity: 'flow_node',
                        identifier: 'next',
                        type: 'next',
                    },
                    content: {
                        type: 'flow_event',
                        payload: {
                            input: nodeData.input,
                            output: nodeData.output,
                            duration: nodeData.duration,
                            status: nodeData.status,
                        },
                    },
                    metadata: {
                        nodeId: nodeData.nodeId,
                        nodeType: nodeData.nodeType,
                        executionOrder: yield this.getNextExecutionOrder(threadId),
                        timestamp: new Date().toISOString(),
                    },
                    timestamp: new Date(),
                },
            });
            this.logger.log(`✅ Evento do nó registrado: ${dialog.id}`);
            return dialog;
        });
    }
    calculateDuration(threadId, endTime) {
        return __awaiter(this, void 0, void 0, function* () {
            const thread = yield this.prisma.thread.findUnique({
                where: { id: threadId },
                select: { startTime: true },
            });
            if (!(thread === null || thread === void 0 ? void 0 : thread.startTime))
                return 0;
            return endTime.getTime() - thread.startTime.getTime();
        });
    }
    getCurrentMetadata(threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            const thread = yield this.prisma.thread.findUnique({
                where: { id: threadId },
                select: { metadata: true },
            });
            return (thread === null || thread === void 0 ? void 0 : thread.metadata) || {};
        });
    }
    getNextExecutionOrder(threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const lastDialog = yield this.prisma.dialog.findFirst({
                where: {
                    threadId,
                    content: { path: ['type'], equals: 'flow_event' },
                },
                orderBy: { createdAt: 'desc' },
                select: {
                    metadata: true,
                },
            });
            if (!lastDialog)
                return 1;
            const lastOrder = ((_a = lastDialog.metadata) === null || _a === void 0 ? void 0 : _a.executionOrder) || 0;
            return lastOrder + 1;
        });
    }
    getExecutionById(threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.prisma.thread.findUnique({
                where: { id: threadId },
                include: {
                    flow: true,
                    dialogs: {
                        where: {
                            content: { path: ['type'], equals: 'flow_event' },
                        },
                        orderBy: { timestamp: 'asc' },
                    },
                },
            });
        });
    }
    getFlowExecutions(flowId) {
        return __awaiter(this, void 0, void 0, function* () {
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
    updateExecutionMetadata(threadId, metadata) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📝 Atualizando metadados da execução: ${threadId}`);
            const currentMetadata = yield this.getCurrentMetadata(threadId);
            yield this.prisma.thread.update({
                where: { id: threadId },
                data: {
                    metadata: Object.assign(Object.assign({}, currentMetadata), metadata),
                },
            });
            this.logger.log(`✅ Metadados atualizados: ${threadId}`);
        });
    }
};
exports.FlowExecutionTracker = FlowExecutionTracker;
exports.FlowExecutionTracker = FlowExecutionTracker = FlowExecutionTracker_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FlowExecutionTracker);
//# sourceMappingURL=flow-execution-tracker.service.js.map