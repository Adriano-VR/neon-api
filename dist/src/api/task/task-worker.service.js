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
var TaskWorkerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskWorkerService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const task_worker_config_1 = require("../../config/task-worker.config");
const prisma_service_1 = require("../../prisma/prisma.service");
const agent_volt_service_1 = require("../../services/agent-volt.service");
const google_cloud_scheduler_service_1 = require("../../services/google-cloud-scheduler.service");
const chat_streaming_service_1 = require("../chat/chat-streaming.service");
const task_service_1 = require("./task.service");
let TaskWorkerService = TaskWorkerService_1 = class TaskWorkerService {
    constructor(taskService, configService, prisma, agentVoltService, chatStreamingService, googleCloudSchedulerService) {
        this.taskService = taskService;
        this.configService = configService;
        this.prisma = prisma;
        this.agentVoltService = agentVoltService;
        this.chatStreamingService = chatStreamingService;
        this.googleCloudSchedulerService = googleCloudSchedulerService;
        this.logger = new common_1.Logger(TaskWorkerService_1.name);
        this.workerId = `worker-${process.pid}-${Date.now()}`;
        this.interval = null;
        this.isRunning = false;
        this.currentExecutions = new Set();
        this.config = (0, task_worker_config_1.getTaskWorkerConfig)(configService);
    }
    onModuleInit() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.config.enabled && !this.config.useGoogleCloudScheduler) {
                this.logger.log('🚀 TaskWorker - Iniciando worker interno de tasks...');
                this.startWorker();
            }
            else if (this.config.useGoogleCloudScheduler) {
                this.logger.log('☁️ TaskWorker - Usando Google Cloud Scheduler, worker interno desabilitado');
            }
            else {
                this.logger.log('⏸️ TaskWorker - Worker desabilitado pela configuração');
            }
        });
    }
    onModuleDestroy() {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛑 TaskWorker - Parando worker...');
            this.stopWorker();
        });
    }
    startWorker() {
        if (this.interval) {
            this.logger.warn('⚠️ TaskWorker - Worker já está rodando');
            return;
        }
        this.logger.log(`🔄 TaskWorker - Iniciando processamento a cada ${this.config.interval}ms`);
        this.interval = setInterval(() => __awaiter(this, void 0, void 0, function* () {
            yield this.processQueue();
        }), this.config.interval);
    }
    stopWorker() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
            this.logger.log('✅ TaskWorker - Worker parado');
        }
    }
    processQueue() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.isRunning) {
                this.logger.debug('⏳ TaskWorker - Processamento já em andamento, pulando...');
                return;
            }
            if (this.currentExecutions.size >= this.config.maxConcurrent) {
                this.logger.debug(`⏳ TaskWorker - Limite de execuções concorrentes atingido (${this.currentExecutions.size}/${this.config.maxConcurrent})`);
                return;
            }
            this.isRunning = true;
            try {
                const taskQueue = yield this.taskService.getNextTaskQueue();
                if (!taskQueue) {
                    this.logger.debug('📭 TaskWorker - Nenhuma TaskQueue pendente');
                    return;
                }
                const execution = taskQueue.executions.find((exec) => exec.status === 'ENQUEUED');
                if (!execution) {
                    this.logger.warn(`⚠️ TaskWorker - Entrando no if de execuções RUNNING`);
                    if (taskQueue.executions && taskQueue.executions.length > 0) {
                        const runningExecutions = taskQueue.executions.filter((exec) => exec.status === 'RUNNING');
                        if (runningExecutions.length > 0) {
                            const now = new Date();
                            const timeoutMs = 10 * 60 * 1000;
                            for (const runningExecution of runningExecutions) {
                                const executionStartTime = new Date(runningExecution.startedAt);
                                const timeElapsed = now.getTime() - executionStartTime.getTime();
                                if (timeElapsed >= timeoutMs) {
                                    this.logger.warn(`⚠️ TaskWorker - Execução ${runningExecution.id} excedeu timeout de 10 minutos (${Math.round(timeElapsed / 1000 / 60)} min) - marcando como FAILED`);
                                    yield this.taskService.failExecution(runningExecution.id, 'Execução excedeu timeout de 10 minutos');
                                }
                                else {
                                    this.logger.log(`⏳ TaskWorker - Execução ${runningExecution.id} ainda dentro do timeout (${Math.round((timeoutMs - timeElapsed) / 1000 / 60)} min restantes)`);
                                }
                            }
                        }
                        else {
                            yield this.taskService.processTaskQueueLifecycle(taskQueue, taskQueue.task);
                            this.logger.warn(`⚠️ TaskWorker - TaskQueue ${taskQueue.id} sem execução ENQUEUED - finalizando ciclo de vida`);
                        }
                    }
                    return;
                }
                this.logger.log(`🎯 TaskWorker - Processando TaskQueue ${taskQueue.id} / Execução ${execution.id} da task ${taskQueue.task.name}`);
                this.currentExecutions.add(execution.id);
                this.processExecution(execution, taskQueue.task).finally(() => {
                    this.currentExecutions.delete(execution.id);
                });
            }
            catch (error) {
                this.logger.error('❌ TaskWorker - Erro ao processar fila:', error);
            }
            finally {
                this.isRunning = false;
            }
        });
    }
    processExecution(execution, task) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.taskService.startExecution(execution.id, this.workerId);
                this.logger.log(`▶️ TaskWorker - Execução ${execution.id} iniciada`);
                const result = yield this.executeTask(execution, task);
                yield this.taskService.completeExecution(execution.id, result);
                this.logger.log(`✅ TaskWorker - Execução ${execution.id} concluída com sucesso`);
            }
            catch (error) {
                this.logger.error(`❌ TaskWorker - Erro na execução ${execution.id}:`, error);
                let errorMessage = error.message;
                if (error.message && error.message.includes('Streaming timeout')) {
                    errorMessage = `Stream timeout: VoltAgent não respondeu por mais de 2 minutos`;
                    this.logger.error(`❌ TaskWorker - Stream timeout na execução ${execution.id}`);
                }
                yield this.taskService.failExecution(execution.id, errorMessage);
            }
        });
    }
    executeTask(execution, task) {
        return __awaiter(this, void 0, void 0, function* () {
            const startTime = Date.now();
            try {
                if (task.agentId) {
                    return yield this.executeAgentTask(execution, task);
                }
                else if (task.squadId) {
                    return yield this.executeSquadTask(execution, task);
                }
                else {
                    return yield this.executeGenericTask(execution, task);
                }
            }
            catch (error) {
                this.logger.error(`❌ TaskWorker - Erro ao executar task ${execution.taskId}:`, error);
                throw error;
            }
            finally {
                const executionTime = Date.now() - startTime;
                this.logger.log(`⏱️ TaskWorker - Execução ${execution.id} levou ${executionTime}ms`);
            }
        });
    }
    executeAgentTask(execution, task) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🤖 TaskWorker - Executando task com agente ${task.agentId} (threadType: ${task.threadType})`, {
                agentId: task.agentId,
                threadType: task.threadType,
                taskId: task.id,
                executionId: execution.id,
            });
            const agent = yield this.chatStreamingService.getAgent({ agentId: task.agentId });
            if (!agent) {
                throw new Error(`Agente não encontrado: ${task.agentId}`);
            }
            if (agent.status !== 'ACTIVE') {
                throw new Error(`Agente não está ativo: ${task.agentId}`);
            }
            const agentResponse = yield this.executeAgentByFramework(task, agent, execution);
            const executionTime = execution.startedAt
                ? Date.now() - new Date(execution.startedAt).getTime()
                : 0;
            let threadIds = [];
            switch (task.threadType) {
                case 'SINGLE': {
                    let singleThread = yield this.prisma.thread.findFirst({
                        where: {
                            metadata: {
                                path: ['taskId'],
                                equals: task.id,
                            },
                            type: 'GENERIC',
                            isDeleted: false,
                        },
                        include: {
                            members: true,
                        },
                    });
                    if (!singleThread) {
                        this.logger.log(`🆕 TaskWorker - Criando nova thread SINGLE para agent task ${task.id}`);
                        singleThread = yield this.prisma.thread.create({
                            data: {
                                title: `Thread do Agente ${task.agentId}`,
                                type: 'GENERIC',
                                status: 'RUNNING',
                                taskExecutionId: execution.id,
                                metadata: {
                                    taskId: task.id,
                                    agentId: task.agentId,
                                    threadType: 'SINGLE',
                                    executionId: execution.id,
                                    createdAt: new Date().toISOString(),
                                },
                                members: {
                                    create: {
                                        entity: 'AGENT',
                                        entityId: task.agentId,
                                        status: 'RUNNING',
                                        metadata: {
                                            agentId: task.agentId,
                                            threadType: 'SINGLE',
                                            taskId: task.id,
                                        },
                                    },
                                },
                            },
                            include: {
                                members: true,
                            },
                        });
                    }
                    else {
                        this.logger.log(`🔄 TaskWorker - Reutilizando thread SINGLE existente ${singleThread.id} para agent task ${task.id}`);
                        yield this.prisma.thread.update({
                            where: { id: singleThread.id },
                            data: {
                                taskExecutionId: execution.id,
                                metadata: Object.assign(Object.assign({}, singleThread.metadata), { lastExecutionId: execution.id, lastExecutionAt: new Date().toISOString() }),
                            },
                        });
                    }
                    yield this.createTaskDialogs(singleThread, task, agent, execution, agentResponse);
                    threadIds = [singleThread.id];
                    break;
                }
                case 'PER_EXECUTION': {
                    this.logger.log(`🆕 TaskWorker - Criando nova thread PER_EXECUTION para execução ${execution.id}`);
                    const perExecutionThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread do Agente - Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                taskId: task.id,
                                agentId: task.agentId,
                                threadType: 'PER_EXECUTION',
                                executionId: execution.id,
                                createdAt: new Date().toISOString(),
                            },
                            members: {
                                create: {
                                    entity: 'AGENT',
                                    entityId: task.agentId,
                                    status: 'RUNNING',
                                    metadata: {
                                        agentId: task.agentId,
                                        threadType: 'PER_EXECUTION',
                                        taskId: task.id,
                                        executionId: execution.id,
                                    },
                                },
                            },
                        },
                        include: {
                            members: true,
                        },
                    });
                    yield this.createTaskDialogs(perExecutionThread, task, agent, execution, agentResponse);
                    threadIds = [perExecutionThread.id];
                    break;
                }
                case 'MULTIPLE': {
                    this.logger.log(`🆕 TaskWorker - Criando thread inicial MULTIPLE para execução ${execution.id}`);
                    const initialThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread do Agente - Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                taskId: task.id,
                                agentId: task.agentId,
                                threadType: 'MULTIPLE',
                                executionId: execution.id,
                                createdAt: new Date().toISOString(),
                                isMultipleThread: true,
                            },
                            members: {
                                create: {
                                    entity: 'AGENT',
                                    entityId: task.agentId,
                                    status: 'RUNNING',
                                    metadata: {
                                        agentId: task.agentId,
                                        threadType: 'MULTIPLE',
                                        taskId: task.id,
                                        executionId: execution.id,
                                    },
                                },
                            },
                        },
                        include: {
                            members: true,
                        },
                    });
                    yield this.createTaskDialogs(initialThread, task, agent, execution, agentResponse);
                    threadIds = [initialThread.id];
                    break;
                }
                default: {
                    const defaultThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread Padrão Squad - Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                squadId: task.squadId,
                                threadType: 'DEFAULT',
                                executionId: execution.id,
                            },
                        },
                    });
                    threadIds = [defaultThread.id];
                    break;
                }
            }
            this.logger.log(`✅ TaskWorker - Criadas ${threadIds.length} threads para execução ${execution.id}`);
            return {
                type: 'AGENT',
                agentId: task.agentId,
                threadType: task.threadType,
                threadIds,
                message: `Task executada com sucesso via agente (${threadIds.length} threads criadas)`,
                executionTime,
            };
        });
    }
    executeSquadTask(execution, task) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`👥 TaskWorker - Executando task com squad ${task.squadId} (threadType: ${task.threadType})`);
            yield new Promise((resolve) => setTimeout(resolve, 2000));
            const executionTime = execution.startedAt
                ? Date.now() - new Date(execution.startedAt).getTime()
                : 0;
            let threadIds = [];
            switch (task.threadType) {
                case 'SINGLE':
                    const singleThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread do Squad ${task.squadId}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                squadId: task.squadId,
                                threadType: 'SINGLE',
                                executionId: execution.id,
                            },
                        },
                    });
                    threadIds = [singleThread.id];
                    break;
                case 'PER_EXECUTION':
                    const perExecutionThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread Squad da Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                squadId: task.squadId,
                                threadType: 'PER_EXECUTION',
                                executionId: execution.id,
                            },
                        },
                    });
                    threadIds = [perExecutionThread.id];
                    break;
                case 'MULTIPLE':
                    const multipleThreads = yield Promise.all([
                        this.prisma.thread.create({
                            data: {
                                title: `Thread Squad Massa 1 - Execução ${execution.id}`,
                                type: 'GENERIC',
                                status: 'RUNNING',
                                taskExecutionId: execution.id,
                                metadata: {
                                    squadId: task.squadId,
                                    threadType: 'MULTIPLE',
                                    executionId: execution.id,
                                    threadIndex: 1,
                                },
                            },
                        }),
                        this.prisma.thread.create({
                            data: {
                                title: `Thread Squad Massa 2 - Execução ${execution.id}`,
                                type: 'GENERIC',
                                status: 'RUNNING',
                                taskExecutionId: execution.id,
                                metadata: {
                                    squadId: task.squadId,
                                    threadType: 'MULTIPLE',
                                    executionId: execution.id,
                                    threadIndex: 2,
                                },
                            },
                        }),
                    ]);
                    threadIds = multipleThreads.map((thread) => thread.id);
                    break;
                default:
                    const defaultThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread Squad Padrão - Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                squadId: task.squadId,
                                threadType: 'DEFAULT',
                                executionId: execution.id,
                            },
                        },
                    });
                    threadIds = [defaultThread.id];
            }
            this.logger.log(`✅ TaskWorker - Criadas ${threadIds.length} threads de squad para execução ${execution.id}`);
            return {
                type: 'squad',
                squadId: task.squadId,
                threadType: task.threadType,
                threadIds,
                message: `Task executada com sucesso via squad (${threadIds.length} threads criadas)`,
                executionTime,
            };
        });
    }
    executeGenericTask(execution, task) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔧 TaskWorker - Executando task genérica (threadType: ${task.threadType})`);
            yield new Promise((resolve) => setTimeout(resolve, 500));
            const executionTime = execution.startedAt
                ? Date.now() - new Date(execution.startedAt).getTime()
                : 0;
            let threadIds = [];
            switch (task.threadType) {
                case 'SINGLE':
                    const singleThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread Genérica - Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                threadType: 'SINGLE',
                                executionId: execution.id,
                            },
                        },
                    });
                    threadIds = [singleThread.id];
                    break;
                case 'PER_EXECUTION':
                    const perExecutionThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread Genérica da Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                threadType: 'PER_EXECUTION',
                                executionId: execution.id,
                            },
                        },
                    });
                    threadIds = [perExecutionThread.id];
                    break;
                case 'MULTIPLE':
                    const multipleThreads = yield Promise.all([
                        this.prisma.thread.create({
                            data: {
                                title: `Thread Genérica Massa 1 - Execução ${execution.id}`,
                                type: 'GENERIC',
                                status: 'RUNNING',
                                taskExecutionId: execution.id,
                                metadata: {
                                    threadType: 'MULTIPLE',
                                    executionId: execution.id,
                                    threadIndex: 1,
                                },
                            },
                        }),
                        this.prisma.thread.create({
                            data: {
                                title: `Thread Genérica Massa 2 - Execução ${execution.id}`,
                                type: 'GENERIC',
                                status: 'RUNNING',
                                taskExecutionId: execution.id,
                                metadata: {
                                    threadType: 'MULTIPLE',
                                    executionId: execution.id,
                                    threadIndex: 2,
                                },
                            },
                        }),
                    ]);
                    threadIds = multipleThreads.map((thread) => thread.id);
                    break;
                default:
                    const defaultThread = yield this.prisma.thread.create({
                        data: {
                            title: `Thread Genérica Padrão - Execução ${execution.id}`,
                            type: 'GENERIC',
                            status: 'RUNNING',
                            taskExecutionId: execution.id,
                            metadata: {
                                threadType: 'DEFAULT',
                                executionId: execution.id,
                            },
                        },
                    });
                    threadIds = [defaultThread.id];
            }
            this.logger.log(`✅ TaskWorker - Criadas ${threadIds.length} threads genéricas para execução ${execution.id}`);
            return {
                type: 'generic',
                threadType: task.threadType,
                threadIds,
                message: `Task genérica executada com sucesso (${threadIds.length} threads criadas)`,
                executionTime,
            };
        });
    }
    enableWorker() {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🔄 TaskWorker - Habilitando worker...');
            this.config.enabled = true;
            this.startWorker();
        });
    }
    disableWorker() {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🔄 TaskWorker - Desabilitando worker...');
            this.config.enabled = false;
            this.stopWorker();
        });
    }
    getWorkerStatus() {
        return __awaiter(this, void 0, void 0, function* () {
            return {
                enabled: this.config.enabled,
                isRunning: this.isRunning,
                currentExecutions: this.currentExecutions.size,
                maxConcurrent: this.config.maxConcurrent,
                workerId: this.workerId,
                interval: this.config.interval,
                timeout: this.config.timeout,
            };
        });
    }
    getCurrentExecutions() {
        return __awaiter(this, void 0, void 0, function* () {
            return Array.from(this.currentExecutions);
        });
    }
    executeTaskExecution(execution) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🎯 TaskWorker - Executando TaskExecution ${execution.id} via Google Cloud`);
            try {
                const result = yield this.executeTask(execution, execution.task);
                yield this.prisma.taskExecution.update({
                    where: { id: execution.id },
                    data: {
                        status: 'COMPLETED',
                        endedAt: new Date(),
                        result: JSON.stringify(result),
                    },
                });
                this.logger.log(`✅ TaskWorker - TaskExecution ${execution.id} executada com sucesso via Google Cloud`);
                return result;
            }
            catch (error) {
                this.logger.error(`❌ TaskWorker - Erro na TaskExecution ${execution.id}:`, error);
                yield this.prisma.taskExecution.update({
                    where: { id: execution.id },
                    data: {
                        status: 'FAILED',
                        endedAt: new Date(),
                        error: error.message || 'Erro desconhecido',
                    },
                });
                throw error;
            }
        });
    }
    runWorker() {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🚀 TaskWorker - Executando worker manualmente');
            let processedExecutions = 0;
            let failedExecutions = 0;
            try {
                const pendingExecutions = yield this.prisma.taskExecution.findMany({
                    where: {
                        status: 'ENQUEUED',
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
                    orderBy: {
                        createdAt: 'asc',
                    },
                    take: 10,
                });
                this.logger.log(`📋 TaskWorker - Encontradas ${pendingExecutions.length} execuções pendentes`);
                if (pendingExecutions.length === 0) {
                    return {
                        processedExecutions: 0,
                        failedExecutions: 0,
                        message: 'Nenhuma execução pendente encontrada',
                    };
                }
                for (const execution of pendingExecutions) {
                    try {
                        this.logger.log(`🔄 TaskWorker - Processando execução ${execution.id}`);
                        yield this.prisma.taskExecution.update({
                            where: { id: execution.id },
                            data: {
                                status: 'RUNNING',
                                startedAt: new Date(),
                            },
                        });
                        yield this.executeTask(execution, execution.task);
                        yield this.prisma.taskExecution.update({
                            where: { id: execution.id },
                            data: {
                                status: 'COMPLETED',
                                endedAt: new Date(),
                            },
                        });
                        processedExecutions++;
                        this.logger.log(`✅ TaskWorker - Execução ${execution.id} concluída com sucesso`);
                    }
                    catch (error) {
                        failedExecutions++;
                        this.logger.error(`❌ TaskWorker - Erro na execução ${execution.id}:`, error);
                        yield this.prisma.taskExecution.update({
                            where: { id: execution.id },
                            data: {
                                status: 'FAILED',
                                endedAt: new Date(),
                                error: error.message || 'Erro desconhecido',
                            },
                        });
                    }
                }
                this.logger.log(`🎯 TaskWorker - Execução manual concluída: ${processedExecutions} sucessos, ${failedExecutions} falhas`);
                return {
                    processedExecutions,
                    failedExecutions,
                    message: `Processadas ${processedExecutions} execuções com sucesso, ${failedExecutions} falharam`,
                };
            }
            catch (error) {
                this.logger.error('❌ TaskWorker - Erro na execução manual:', error);
                throw error;
            }
        });
    }
    executeAgentByFramework(task, agent, execution) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🚀 TaskWorker - Executando agente`, {
                agentId: agent.id,
                agentName: agent.name,
                framework: agent.framework,
                taskId: task.id,
            });
            switch (agent.framework) {
                case 'VOLTAGENT':
                    return yield this.executeWithAgentVolt(agent, task.instructions || 'Execute a tarefa conforme as instruções.', 'task-execution', execution.id);
                case 'AGNO':
                default:
                    return yield this.executeWithAgno(agent, task.instructions || 'Execute a tarefa conforme as instruções.', 'task-execution', execution.id);
            }
        });
    }
    executeWithAgno(agent, instructions, userId, executionId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j;
            this.logger.log(`🚀 TaskWorker - Executando agente via Agno`, {
                agentId: agent.id,
                agentName: agent.name,
            });
            try {
                const appSettings = (_b = (_a = agent.model) === null || _a === void 0 ? void 0 : _a.provider) === null || _b === void 0 ? void 0 : _b.settings;
                const base_url = (appSettings === null || appSettings === void 0 ? void 0 : appSettings.base_url) || null;
                const agnoPayload = {
                    session_id: executionId,
                    sender: {
                        entity: 'user',
                        identifier: 'task-execution',
                        app: 'web-chat',
                    },
                    destination: {
                        entity: 'agent',
                        identifier: agent.id,
                        app: 'agent',
                    },
                    content: {
                        type: 'text',
                        payload: {
                            text: instructions,
                        },
                    },
                    metadata: {
                        agentId: agent.id,
                        agentSlug: agent.slug,
                        taskId: agent.id,
                        executionId: executionId,
                        timestamp: new Date().toISOString(),
                    },
                    timestamp: new Date().toISOString(),
                    agent: Object.assign({ id: agent.id, slug: agent.slug, name: agent.name, instructions: agent.instructions, currentModelId: agent.modelId, workspaceId: agent.workspaceId, provider: ((_d = (_c = agent.model) === null || _c === void 0 ? void 0 : _c.provider) === null || _d === void 0 ? void 0 : _d.slug) === 'zai'
                            ? 'zai'
                            : ((_f = (_e = agent.model) === null || _e === void 0 ? void 0 : _e.provider) === null || _f === void 0 ? void 0 : _f.slug) || 'zai', model: ((_g = agent.model) === null || _g === void 0 ? void 0 : _g.slug) || '', api_key: (appSettings === null || appSettings === void 0 ? void 0 : appSettings.apiKey) || '', base_url: base_url || null }, (agent.vectorStoreId && {
                        vectorStoreId: agent.vectorStoreId,
                    })),
                };
                const agnoUrl = process.env.AGNO_BASE_URL || 'http://localhost:8080';
                this.logger.log(`📤 TaskWorker - Enviando para o Agno`, {
                    sessionId: executionId,
                    agentName: agent.name,
                    agnoUrl: `${agnoUrl}/api/v1/webhook/web-chat`,
                    payloadSize: JSON.stringify(agnoPayload).length,
                    payload: agnoPayload,
                });
                try {
                    const agnoResponse = yield fetch(`${agnoUrl}/api/v1/webhook/web-chat`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(agnoPayload),
                    });
                    this.logger.log(`📥 TaskWorker - Resposta do Agno`, {
                        status: agnoResponse.status,
                        statusText: agnoResponse.statusText,
                        headers: Object.fromEntries(agnoResponse.headers.entries()),
                    });
                    if (!agnoResponse.ok) {
                        const errorText = yield agnoResponse.text();
                        this.logger.error(`❌ TaskWorker - Erro no Agno`, {
                            status: agnoResponse.status,
                            statusText: agnoResponse.statusText,
                            errorText,
                            payload: agnoPayload,
                        });
                        throw new Error(`Erro no Agno: ${agnoResponse.status} - ${errorText}`);
                    }
                    if (!agnoResponse.ok) {
                        const errorText = yield agnoResponse.text();
                        this.logger.error(`❌ TaskWorker - Erro no Agno`, {
                            status: agnoResponse.status,
                            statusText: agnoResponse.statusText,
                            errorText,
                            payload: agnoPayload,
                        });
                        throw new Error(`Erro no Agno: ${agnoResponse.status} - ${errorText}`);
                    }
                    const agnoResult = yield agnoResponse.json();
                    const agentResponse = ((_j = (_h = agnoResult.content) === null || _h === void 0 ? void 0 : _h.payload) === null || _j === void 0 ? void 0 : _j.text) ||
                        'Erro ao processar resposta do agente';
                    this.logger.log(`✅ TaskWorker - Agente executado com sucesso`, {
                        agentId: agent.id,
                        responseLength: agentResponse.length,
                    });
                    return agentResponse;
                }
                catch (fetchError) {
                    this.logger.error(`❌ TaskWorker - Erro na requisição para o Agno`, {
                        error: fetchError.message,
                        agnoUrl,
                        payload: agnoPayload,
                    });
                    throw fetchError;
                }
            }
            catch (error) {
                this.logger.error(`❌ TaskWorker - Erro ao executar agente via Agno:`, error);
                if (error.message && error.message.includes('Stream timeout')) {
                    this.logger.error(`❌ Stream timeout detectado na execução via Agno:`, error.message);
                    throw new Error(`Streaming timeout: ${error.message}`);
                }
                throw error;
            }
        });
    }
    executeWithAgentVolt(agent, instructions, userId, executionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🚀 TaskWorker - Executando agente via VoltAgent ${agent.slug}`);
                const isInitialized = yield this.agentVoltService.isAgentInitialized(agent.slug);
                if (!isInitialized) {
                    this.logger.log(`🔄 TaskWorker - Inicializando agente ${agent.slug} no AgentVolt...`);
                    const success = yield this.agentVoltService.initializeAgent({
                        slug: agent.slug,
                        name: agent.name,
                        instructions: agent.instructions,
                        model: {
                            temperature: 0.7,
                            maxTokens: 4000,
                        },
                    });
                    if (!success) {
                        throw new Error('Falha ao inicializar agente no AgentVolt');
                    }
                }
                const stream = yield this.agentVoltService.streamWithAgentVolt(agent.slug, instructions, userId, executionId, agent, {
                    contextLimit: 10,
                    temperature: 0.7,
                    maxTokens: 1000,
                });
                const structuredResponse = yield this.chatStreamingService.createStream({
                    agentVoltStream: stream,
                    isChatStreaming: false,
                    inactivityTimeout: this.config.streamInactivityTimeout,
                });
                return structuredResponse;
            }
            catch (error) {
                this.logger.error(`❌ TaskWorker - Erro no AgentVolt:`, error);
                if (error.message && error.message.includes('Stream timeout')) {
                    this.logger.error(`❌ Stream timeout detectado na execução via VoltAgent:`, error.message);
                    throw new Error(`Streaming timeout: ${error.message}`);
                }
                throw error;
            }
        });
    }
    createTaskDialogs(thread, task, agent, execution, agentResponse) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`💬 TaskWorker - Criando dialogs para thread ${thread.id}`);
            try {
                const taskDialog = yield this.chatStreamingService.createDialog({
                    thread: thread,
                    content: [{
                            type: 'text',
                            text: task.instructions || 'Execute a tarefa conforme as instruções.',
                        }],
                    sender: {
                        entity: 'TASK',
                        identifier: 'task-execution',
                        app: 'TASK_WORKER',
                    },
                    destination: {
                        entity: 'AGENT',
                        identifier: agent.id,
                        app: 'AGENT',
                    },
                    metadata: {
                        taskId: task.id,
                        executionId: execution.id,
                        agentId: agent.id,
                        timestamp: new Date().toISOString(),
                    },
                });
                this.logger.log(`✅ TaskWorker - Dialog da TASK criado: ${taskDialog.id}`);
                const agentDialog = yield this.chatStreamingService.createDialog({
                    thread: thread,
                    sender: {
                        entity: 'AGENT',
                        identifier: agent.id,
                        app: 'AGENT',
                        name: agent.name,
                    },
                    destination: {
                        entity: 'TASK',
                        identifier: 'task-execution',
                        app: 'TASK_WORKER',
                    },
                    content: Array.isArray(agentResponse === null || agentResponse === void 0 ? void 0 : agentResponse.parts) ? agentResponse.parts : [{
                            type: 'text',
                            text: 'Resposta Invalida do Agente',
                        }],
                    metadata: Object.assign({ taskId: task.id, executionId: execution.id, agentId: agent.id, timestamp: new Date().toISOString() }, (!Array.isArray(agentResponse === null || agentResponse === void 0 ? void 0 : agentResponse.parts) && {
                        response: agentResponse,
                    })),
                });
                this.logger.log(`✅ TaskWorker - Dialog do AGENT criado: ${agentDialog.id}`);
            }
            catch (error) {
                this.logger.error(`❌ TaskWorker - Erro ao criar dialogs:`, error);
                throw error;
            }
        });
    }
};
exports.TaskWorkerService = TaskWorkerService;
exports.TaskWorkerService = TaskWorkerService = TaskWorkerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [task_service_1.TaskService,
        config_1.ConfigService,
        prisma_service_1.PrismaService,
        agent_volt_service_1.AgentVoltService,
        chat_streaming_service_1.ChatStreamingService,
        google_cloud_scheduler_service_1.GoogleCloudSchedulerService])
], TaskWorkerService);
//# sourceMappingURL=task-worker.service.js.map