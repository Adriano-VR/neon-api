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
var GCloudTaskService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GCloudTaskService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const task_worker_service_1 = require("./task-worker.service");
let GCloudTaskService = GCloudTaskService_1 = class GCloudTaskService {
    constructor(prisma, taskWorkerService) {
        this.prisma = prisma;
        this.taskWorkerService = taskWorkerService;
        this.logger = new common_1.Logger(GCloudTaskService_1.name);
    }
    executeTask(body) {
        return __awaiter(this, void 0, void 0, function* () {
            const startTime = Date.now();
            try {
                this.logger.log('☁️ GCloudTaskService - Recebendo execução do Google Cloud Scheduler');
                this.logger.log('📋 Dados recebidos:', Object.assign(Object.assign({}, body), { timestamp: new Date().toISOString(), processingTime: `${Date.now() - startTime}ms` }));
                const { taskId, executionType } = body;
                if (!taskId) {
                    this.logger.error('❌ Dados obrigatórios não fornecidos:', {
                        taskId: !!taskId,
                        executionType,
                    });
                    throw new common_1.BadRequestException('taskId é obrigatório');
                }
                this.logger.log('✅ Dados obrigatórios validados com sucesso');
                this.logger.log('🔍 Buscando task ativa no banco de dados:', { taskId });
                const task = yield this.prisma.task.findUnique({
                    where: {
                        id: taskId,
                        status: 'ACTIVE',
                        deletedAt: null,
                    },
                    include: {
                        agent: {
                            include: {
                                model: {
                                    include: {
                                        provider: true,
                                    },
                                },
                                workspace: true,
                            },
                        },
                        workspace: true,
                    },
                });
                if (!task) {
                    this.logger.error('❌ Task ativa não encontrada:', { taskId });
                    throw new common_1.BadRequestException(`Task ativa com ID ${taskId} não encontrada`);
                }
                this.logger.log('✅ Task ativa encontrada:', {
                    taskId: task.id,
                    taskName: task.name,
                    status: task.status,
                    workspaceId: task.workspaceId,
                    agentId: task.agentId,
                    squadId: task.squadId,
                });
                this.logger.log('✅ Task validada com sucesso');
                this.logger.log(`🆕 Criando TaskExecution para task ${taskId}`);
                this.logger.log('📊 Configurações da execução:', {
                    taskId,
                    executionType,
                    immediate: true,
                });
                const taskExecution = yield this.prisma.taskExecution.create({
                    data: {
                        taskId: taskId,
                        status: 'RUNNING',
                        scheduledAt: new Date(),
                        maxRetries: task.maxRetries,
                        timeout: task.timeout,
                    },
                    include: {
                        task: {
                            include: {
                                agent: {
                                    include: {
                                        model: {
                                            include: {
                                                provider: true,
                                            },
                                        },
                                        workspace: true,
                                    },
                                },
                            },
                        },
                    },
                });
                this.logger.log('📊 TaskExecution criada:', {
                    taskExecutionId: taskExecution.id,
                    taskId: taskExecution.taskId,
                    status: taskExecution.status,
                    scheduledAt: taskExecution.scheduledAt,
                });
                this.logger.log(`🎯 Iniciando execução assíncrona da TaskExecution ${taskExecution.id} da task ${task.name}`);
                this.logger.log('📊 Dados da execução:', {
                    executionId: taskExecution.id,
                    taskId: taskExecution.taskId,
                    taskName: task.name,
                    agentId: task.agentId,
                    squadId: task.squadId,
                    status: taskExecution.status,
                });
                this.taskWorkerService.executeTaskExecution(taskExecution).catch(error => {
                    this.logger.error(`❌ Erro na execução assíncrona da TaskExecution ${taskExecution.id}:`, {
                        error: error.message,
                        stack: error.stack,
                        taskExecutionId: taskExecution.id,
                        taskId: taskId,
                    });
                });
                this.logger.log(`✅ TaskExecution ${taskExecution.id} enviada para execução assíncrona`);
                return {
                    success: true,
                    message: 'TaskExecution criada e enviada para execução',
                    executionId: taskExecution.id,
                    taskId: taskId,
                    processingTime: `${Date.now() - startTime}ms`,
                };
            }
            catch (error) {
                this.logger.error('❌ GCloudTaskService - Erro ao executar task:', {
                    error: error.message,
                    stack: error.stack,
                    body,
                    processingTime: `${Date.now() - startTime}ms`,
                });
                return {
                    success: false,
                    message: error.message || 'Erro interno do servidor',
                    error: error.message,
                    processingTime: `${Date.now() - startTime}ms`,
                };
            }
        });
    }
    healthCheck() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('🏥 GCloudTaskService - Health check solicitado');
                yield this.prisma.$queryRaw `SELECT 1`;
                return {
                    success: true,
                    message: 'Serviço funcionando corretamente',
                    timestamp: new Date().toISOString(),
                    service: 'gcloud-task-executor',
                };
            }
            catch (error) {
                this.logger.error('❌ GCloudTaskService - Erro no health check:', error);
                return {
                    success: false,
                    message: 'Serviço com problemas',
                    error: error.message,
                    timestamp: new Date().toISOString(),
                };
            }
        });
    }
};
exports.GCloudTaskService = GCloudTaskService;
exports.GCloudTaskService = GCloudTaskService = GCloudTaskService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        task_worker_service_1.TaskWorkerService])
], GCloudTaskService);
//# sourceMappingURL=gcloud-task.service.js.map