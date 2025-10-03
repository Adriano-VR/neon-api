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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const google_cloud_scheduler_service_1 = require("../../services/google-cloud-scheduler.service");
const fs = require("fs");
const path = require("path");
let TaskService = class TaskService {
    constructor(prisma, googleCloudSchedulerService) {
        this.prisma = prisma;
        this.googleCloudSchedulerService = googleCloudSchedulerService;
    }
    generateTaskInstructions(taskName, taskDescription, taskInstructions) {
        console.log('📝 TaskService - Gerando instruções personalizadas para:', taskName);
        try {
            const templatePath = path.join(process.cwd(), 'src', 'api', 'task', 'instructions_template.md');
            console.log('📁 TaskService - Caminho do template:', templatePath);
            const template = fs.readFileSync(templatePath, 'utf-8');
            console.log('✅ TaskService - Template lido com sucesso');
            const personalizedInstructions = template
                .replace(/\[Descreva em 1–2 frases o propósito principal da tarefa\.\]/g, taskDescription || `Executar a tarefa: ${taskName}`)
                .replace(/\[Requisito 1\]/g, 'Verificar se todos os dados necessários estão disponíveis')
                .replace(/\[Requisito 2\]/g, 'Confirmar que o agente/squad está ativo e configurado')
                .replace(/\[Requisito 3\]/g, 'Validar permissões e acesso aos recursos necessários')
                .replace(/\[Primeiro passo claro e acionável\]/g, 'Inicializar a execução da tarefa')
                .replace(/\[Segundo passo\]/g, 'Executar as instruções específicas da tarefa')
                .replace(/\[Terceiro passo\]/g, 'Processar e validar os resultados obtidos')
                .replace(/\[Continue até o fim do fluxo\]/g, 'Finalizar e reportar o status da execução')
                .replace(/\[Critério 1 — o que garante que a tarefa está finalizada\]/g, 'Todas as instruções foram executadas com sucesso')
                .replace(/\[Critério 2\]/g, 'Resultados foram processados e validados')
                .replace(/\[Critério 3\]/g, 'Status final foi reportado corretamente')
                .replace(/\[Notas adicionais, links úteis, cuidados de segurança ou conformidade\]/g, 'Seguir as políticas de segurança da plataforma. Em caso de erro, reportar detalhes para análise.');
            if (taskInstructions) {
                const customInstructions = `

## Instruções Específicas
${taskInstructions}

---`;
                const finalInstructions = personalizedInstructions.replace(/## Observações/, customInstructions + '\n\n## Observações');
                console.log('✅ TaskService - Instruções específicas adicionadas');
                return finalInstructions;
            }
            console.log('✅ TaskService - Instruções personalizadas geradas com sucesso');
            return personalizedInstructions;
        }
        catch (error) {
            console.error('❌ TaskService - Erro ao gerar instruções:', error);
            const fallbackInstructions = `# Instruções da Task ${taskName}

## Objetivo
${taskDescription || `Executar a tarefa: ${taskName}`}

## Pré-requisitos
- Verificar se todos os dados necessários estão disponíveis
- Confirmar que o agente/squad está ativo e configurado
- Validar permissões e acesso aos recursos necessários

## Passo a Passo
1. Inicializar a execução da tarefa
2. Executar as instruções específicas da tarefa
3. Processar e validar os resultados obtidos
4. Finalizar e reportar o status da execução

## Critérios de Conclusão
- Todas as instruções foram executadas com sucesso
- Resultados foram processados e validados
- Status final foi reportado corretamente

## Observações
- Seguir as políticas de segurança da plataforma
- Em caso de erro, reportar detalhes para análise
${taskInstructions ? `\n## Instruções Específicas\n${taskInstructions}` : ''}
`;
            console.log('⚠️ TaskService - Usando instruções de fallback');
            return fallbackInstructions;
        }
    }
    findAll() {
        return __awaiter(this, arguments, void 0, function* (query = {}) {
            try {
                console.log('🔍 TaskService - Buscando tasks com query:', query);
                const { where = {}, include = {}, orderBy = { createdAt: 'desc' }, take, skip, } = query;
                const takeValue = take
                    ? typeof take === 'string'
                        ? parseInt(take)
                        : take
                    : undefined;
                const skipValue = skip
                    ? typeof skip === 'string'
                        ? parseInt(skip)
                        : skip
                    : undefined;
                const tasks = yield this.prisma.task.findMany({
                    where: Object.assign(Object.assign({}, where), { deletedAt: null }),
                    include: Object.assign({ agent: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                description: true,
                            },
                        }, workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        }, executions: {
                            orderBy: {
                                createdAt: 'desc',
                            },
                        } }, include),
                    orderBy,
                    take: takeValue,
                    skip: skipValue,
                });
                console.log(`✅ TaskService - Encontradas ${tasks.length} tasks`);
                const uniqueTasks = tasks.reduce((acc, current) => {
                    const existing = acc.find((task) => task.name === current.name);
                    if (!existing) {
                        acc.push(current);
                    }
                    else if (new Date(current.createdAt) > new Date(existing.createdAt)) {
                        const index = acc.findIndex((task) => task.name === current.name);
                        acc[index] = current;
                    }
                    return acc;
                }, []);
                console.log(`✅ TaskService - Após remoção de duplicatas: ${uniqueTasks.length} tasks`);
                return uniqueTasks;
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao buscar tasks:', error);
                throw error;
            }
        });
    }
    findOne(id_1) {
        return __awaiter(this, arguments, void 0, function* (id, query = {}) {
            try {
                console.log('🔍 TaskService - Buscando task:', id);
                const { include = {} } = query;
                const task = yield this.prisma.task.findFirst({
                    where: {
                        id,
                        deletedAt: null,
                    },
                    include: Object.assign({ agent: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                description: true,
                            },
                        }, workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        }, executions: {
                            orderBy: {
                                createdAt: 'desc',
                            },
                        } }, include),
                });
                if (!task) {
                    throw new common_1.NotFoundException(`Task com ID ${id} não encontrada`);
                }
                console.log('✅ TaskService - Task encontrada:', task.id);
                console.log('🔍 TaskService - Task frequency:', task.frequency);
                console.log('🔍 TaskService - Task frequency type:', typeof task.frequency);
                console.log('🔍 TaskService - Task frequency stringified:', JSON.stringify(task.frequency));
                if (task.frequency && typeof task.frequency === 'string') {
                    try {
                        const parsedFrequency = JSON.parse(task.frequency);
                        console.log('🔍 TaskService - Task frequency parsed:', parsedFrequency);
                        task.frequency = parsedFrequency;
                    }
                    catch (error) {
                        console.error('❌ TaskService - Erro ao fazer parse do frequency:', error);
                        task.frequency = null;
                    }
                }
                console.log('🔍 TaskService - Frequency final:', {
                    frequency: task.frequency,
                    type: typeof task.frequency,
                    stringified: JSON.stringify(task.frequency),
                });
                return task;
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao buscar task:', error);
                throw error;
            }
        });
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🚀 TaskService - Criando nova task:', data);
                const personalizedInstructions = this.generateTaskInstructions(data.name, data.description, data.instructions);
                const task = yield this.prisma.task.create({
                    data: {
                        name: data.name,
                        description: data.description,
                        instructions: personalizedInstructions,
                        status: data.status || 'DRAFT',
                        agentId: data.agentId || null,
                        squadId: data.squadId || null,
                        frequency: data.frequency || null,
                        threadType: data.threadType || 'SINGLE',
                        workspaceId: data.workspaceId,
                        maxRetries: data.maxRetries || 3,
                        retryDelay: data.retryDelay || 300,
                        timeout: data.timeout || 3600,
                    },
                    include: {
                        agent: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                description: true,
                            },
                        },
                        workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                });
                if (data.frequency &&
                    data.frequency.length > 0 &&
                    data.status === 'ACTIVE') {
                    yield this.scheduleNextExecution(task);
                }
                console.log('✅ TaskService - Task criada com sucesso:', task.id);
                return task;
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao criar task:', error);
                throw error;
            }
        });
    }
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 TaskService - Atualizando task:', id, data);
                const currentTask = yield this.prisma.task.findUnique({
                    where: {
                        id,
                        deletedAt: null,
                    },
                    include: {
                        executions: {
                            where: {
                                status: { in: ['ENQUEUED', 'PENDING'] },
                            },
                        },
                    },
                });
                if (!currentTask) {
                    throw new common_1.NotFoundException(`Task com ID ${id} não encontrada`);
                }
                const updateData = {};
                if (data.name !== undefined)
                    updateData.name = data.name;
                if (data.description !== undefined)
                    updateData.description = data.description;
                if (data.instructions !== undefined)
                    updateData.instructions = data.instructions;
                if (data.status !== undefined)
                    updateData.status = data.status;
                if (data.agentId !== undefined)
                    updateData.agentId = data.agentId;
                if (data.squadId !== undefined)
                    updateData.squadId = data.squadId;
                if (data.threadType !== undefined)
                    updateData.threadType = data.threadType;
                if (data.frequency !== undefined) {
                    console.log('🔍 TaskService - Processando frequency:', data.frequency);
                    console.log('🔍 TaskService - Tipo do frequency:', typeof data.frequency);
                    console.log('🔍 TaskService - Frequency stringificado:', JSON.stringify(data.frequency));
                    console.log('🔍 TaskService - Frequency atual da task:', JSON.stringify(currentTask.frequency));
                    console.log('🔍 TaskService - Frequency mudou?', JSON.stringify(currentTask.frequency) !==
                        JSON.stringify(data.frequency));
                    updateData.frequency = data.frequency;
                }
                if (data.maxRetries !== undefined)
                    updateData.maxRetries = data.maxRetries;
                if (data.retryDelay !== undefined)
                    updateData.retryDelay = data.retryDelay;
                if (data.timeout !== undefined)
                    updateData.timeout = data.timeout;
                console.log('🔄 TaskService - Dados filtrados para update:', updateData);
                console.log('🔄 TaskService - Campos que serão atualizados:', Object.keys(updateData));
                let task;
                try {
                    console.log('🔄 TaskService - Executando update no Prisma...');
                    task = yield this.prisma.task.update({
                        where: { id },
                        data: updateData,
                        include: {
                            agent: {
                                select: {
                                    id: true,
                                    name: true,
                                    slug: true,
                                    description: true,
                                },
                            },
                            workspace: {
                                select: {
                                    id: true,
                                    name: true,
                                    slug: true,
                                },
                            },
                        },
                    });
                    console.log('✅ TaskService - Task atualizada no Prisma com sucesso');
                    console.log('✅ TaskService - Task atualizada:', {
                        id: task.id,
                        name: task.name,
                        status: task.status,
                        frequency: task.frequency,
                        nextExecutionAt: task.nextExecutionAt,
                    });
                }
                catch (prismaError) {
                    console.error('❌ TaskService - Erro do Prisma ao atualizar task:', prismaError);
                    console.error('❌ TaskService - Dados que causaram erro:', updateData);
                    throw prismaError;
                }
                if (currentTask.status === 'DRAFT' && task.status === 'ACTIVE') {
                    console.log('🚀 TaskService - Task foi ativada, criando agendamentos...');
                    yield this.activateTask(task);
                }
                if (currentTask.status === 'ACTIVE' && task.status === 'DRAFT') {
                    console.log('�� TaskService - Task foi desativada, removendo agendamentos...');
                    yield this.deactivateTask(task);
                }
                console.log('🔄 TaskService - Chamando syncScheduledExecutions...');
                yield this.syncScheduledExecutions(currentTask, task);
                console.log('✅ TaskService - syncScheduledExecutions concluído');
                console.log('✅ TaskService - Task atualizada com sucesso:', task.id);
                return task;
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao atualizar task:', error);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🗑️ TaskService - Deletando task:', id);
                const scheduledQueues = yield this.prisma.taskQueue.findMany({
                    where: { taskId: id },
                    include: {
                        executions: {
                            where: {
                                status: { in: ['ENQUEUED', 'PENDING'] },
                            },
                        },
                    },
                });
                for (const queue of scheduledQueues) {
                    if (queue.executions.length > 0) {
                        yield this.prisma.taskExecution.updateMany({
                            where: {
                                taskQueueId: queue.id,
                                status: { in: ['ENQUEUED', 'PENDING'] },
                            },
                            data: {
                                status: 'CANCELLED',
                                endedAt: new Date(),
                            },
                        });
                    }
                    yield this.prisma.taskQueue.delete({
                        where: { id: queue.id },
                    });
                }
                console.log(`🛑 TaskService - ${scheduledQueues.length} TaskQueues removidas e execuções canceladas`);
                yield this.prisma.task.update({
                    where: { id },
                    data: {
                        deletedAt: new Date(),
                        isActive: false,
                    },
                });
                console.log('✅ TaskService - Task deletada com sucesso:', id);
                return { message: 'Task deletada com sucesso' };
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao deletar task:', error);
                throw error;
            }
        });
    }
    execute(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('▶️ TaskService - Executando task:', id);
                const task = yield this.prisma.task.findUnique({
                    where: { id, deletedAt: null },
                });
                if (!task) {
                    throw new common_1.NotFoundException(`Task com ID ${id} não encontrada`);
                }
                const taskQueue = yield this.prisma.taskQueue.create({
                    data: {
                        taskId: id,
                        scheduledAt: new Date(),
                        priority: 100,
                        isRecurring: false,
                        maxRetries: task.maxRetries,
                        timeout: task.timeout,
                    },
                });
                const execution = yield this.prisma.taskExecution.create({
                    data: {
                        taskId: id,
                        taskQueueId: taskQueue.id,
                        status: 'ENQUEUED',
                        scheduledAt: taskQueue.scheduledAt,
                        maxRetries: task.maxRetries,
                        timeout: task.timeout,
                    },
                });
                console.log('✅ TaskService - Task agendada:', {
                    taskQueueId: taskQueue.id,
                    executionId: execution.id,
                });
                return {
                    message: 'Task agendada para execução',
                    taskQueueId: taskQueue.id,
                    executionId: execution.id,
                };
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao executar task:', error);
                throw error;
            }
        });
    }
    activateTask(task) {
        return __awaiter(this, void 0, void 0, function* () {
            const startTime = Date.now();
            try {
                console.log('🚀 TaskService - Iniciando ativação de task');
                console.log('📋 Dados da task:', {
                    id: task.id,
                    name: task.name,
                    status: task.status,
                    frequency: task.frequency,
                    workspaceId: task.workspaceId,
                    agentId: task.agentId,
                    squadId: task.squadId,
                    maxRetries: task.maxRetries,
                    timeout: task.timeout,
                    timestamp: new Date().toISOString(),
                });
                if (this.googleCloudSchedulerService.isEnabled()) {
                    console.log('☁️ TaskService - Usando Google Cloud Scheduler para agendamento');
                    console.log('📊 Configurações do Google Cloud Scheduler:', {
                        projectId: this.googleCloudSchedulerService.getConfig().gcloudProjectId,
                        location: this.googleCloudSchedulerService.getConfig().gcloudLocation,
                        queueName: this.googleCloudSchedulerService.getConfig().gcloudQueueName,
                    });
                    if (task.frequency) {
                        console.log('⏰ TaskService - Task possui frequência, criando job agendado');
                        console.log('📋 Frequência da task:', {
                            frequency: task.frequency,
                            taskId: task.id,
                            taskName: task.name,
                        });
                        const cronExpression = this.extractCronExpression(task.frequency);
                        console.log('🔧 Expressão cron extraída:', {
                            originalFrequency: task.frequency,
                            cronExpression,
                            isValid: !!cronExpression,
                        });
                        if (cronExpression) {
                            console.log('🚀 TaskService - Criando job no Google Cloud Scheduler');
                            console.log('📊 Parâmetros do job:', {
                                taskId: task.id,
                                cronExpression,
                                taskName: task.name,
                            });
                            const result = yield this.googleCloudSchedulerService.createScheduledTask(task.id, cronExpression, task.name);
                            console.log('📊 Resultado da criação do job:', {
                                success: result.success,
                                jobName: result.jobName,
                                error: result.error,
                                processingTime: `${Date.now() - startTime}ms`,
                            });
                            if (result.success) {
                                console.log(`✅ TaskService - Job criado no Google Cloud Scheduler: ${result.jobName}`);
                                console.log('📊 Detalhes do job criado:', {
                                    jobName: result.jobName,
                                    taskId: task.id,
                                    taskName: task.name,
                                    cronExpression,
                                    workspaceId: task.workspaceId,
                                    createdAt: new Date().toISOString(),
                                });
                                console.log('💾 TaskService - Salvando referência do job no banco de dados');
                                yield this.prisma.task.update({
                                    where: { id: task.id },
                                    data: {
                                        metadata: Object.assign(Object.assign({}, (task.metadata || {})), { gcloudJobName: result.jobName, gcloudScheduled: true, scheduledAt: new Date().toISOString(), cronExpression }),
                                    },
                                });
                                console.log('✅ TaskService - Referência do job salva no banco de dados');
                                console.log('📊 Metadados atualizados:', {
                                    taskId: task.id,
                                    jobName: result.jobName,
                                    gcloudScheduled: true,
                                    scheduledAt: new Date().toISOString(),
                                });
                            }
                            else {
                                console.error(`❌ TaskService - Erro ao criar job no Google Cloud Scheduler: ${result.error}`);
                                console.error('📊 Detalhes do erro:', {
                                    taskId: task.id,
                                    error: result.error,
                                    cronExpression,
                                    workspaceId: task.workspaceId,
                                });
                                throw new Error(`Erro ao criar job no Google Cloud Scheduler: ${result.error}`);
                            }
                        }
                        else {
                            console.log('⚠️ TaskService - Frequência não contém expressão cron válida');
                            console.log('📊 Frequência inválida:', {
                                frequency: task.frequency,
                                taskId: task.id,
                                taskName: task.name,
                            });
                        }
                    }
                    else {
                        console.log('ℹ️ TaskService - Task sem frequência, não será agendada no Google Cloud Scheduler');
                        console.log('📊 Task sem agendamento:', {
                            taskId: task.id,
                            taskName: task.name,
                            frequency: task.frequency,
                        });
                    }
                }
                else {
                    console.log('🔄 TaskService - Usando sistema interno de agendamento');
                    console.log('📊 Configurações do sistema interno:', {
                        enabled: this.googleCloudSchedulerService.getConfig().enabled,
                        useGoogleCloudScheduler: this.googleCloudSchedulerService.getConfig().useGoogleCloudScheduler,
                    });
                    if (task.frequency) {
                        console.log('⏰ TaskService - Agendando primeira execução com sistema interno');
                        yield this.scheduleNextExecution(task);
                        console.log('✅ TaskService - Task ativada com agendamento recorrente');
                        console.log('📊 Agendamento interno:', {
                            taskId: task.id,
                            frequency: task.frequency,
                            scheduledAt: new Date().toISOString(),
                        });
                    }
                    else {
                        console.log('🚀 TaskService - Criando execução única imediata');
                        const taskQueue = yield this.prisma.taskQueue.create({
                            data: {
                                taskId: task.id,
                                scheduledAt: new Date(),
                                priority: this.calculatePriority(task),
                                isRecurring: false,
                                maxRetries: task.maxRetries,
                                timeout: task.timeout,
                            },
                        });
                        console.log('📊 TaskQueue criada:', {
                            taskQueueId: taskQueue.id,
                            taskId: task.id,
                            scheduledAt: taskQueue.scheduledAt,
                            priority: taskQueue.priority,
                            isRecurring: taskQueue.isRecurring,
                        });
                        const taskExecution = yield this.prisma.taskExecution.create({
                            data: {
                                taskId: task.id,
                                taskQueueId: taskQueue.id,
                                status: 'ENQUEUED',
                                scheduledAt: taskQueue.scheduledAt,
                                maxRetries: task.maxRetries,
                                timeout: task.timeout,
                            },
                        });
                        console.log('📊 TaskExecution criada:', {
                            taskExecutionId: taskExecution.id,
                            taskId: taskExecution.taskId,
                            taskQueueId: taskExecution.taskQueueId,
                            status: taskExecution.status,
                            scheduledAt: taskExecution.scheduledAt,
                        });
                        console.log('✅ TaskService - Task ativada com execução única imediata');
                        console.log('📊 Execução única criada:', {
                            taskId: task.id,
                            taskExecutionId: taskExecution.id,
                            scheduledAt: new Date().toISOString(),
                            processingTime: `${Date.now() - startTime}ms`,
                        });
                    }
                }
                console.log('✅ TaskService - Ativação de task concluída com sucesso');
                console.log('📊 Resumo da ativação:', {
                    taskId: task.id,
                    taskName: task.name,
                    frequency: task.frequency,
                    processingTime: `${Date.now() - startTime}ms`,
                    timestamp: new Date().toISOString(),
                });
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao ativar task:', {
                    error: error.message,
                    stack: error.stack,
                    taskId: task.id,
                    taskName: task.name,
                    processingTime: `${Date.now() - startTime}ms`,
                });
                throw error;
            }
        });
    }
    extractCronExpression(frequency) {
        try {
            if (typeof frequency === 'object' && !Array.isArray(frequency)) {
                return frequency.cronExpression || null;
            }
            else if (Array.isArray(frequency) && frequency.length > 0) {
                return frequency[0] || null;
            }
            return null;
        }
        catch (error) {
            console.error('❌ TaskService - Erro ao extrair expressão cron:', error);
            return null;
        }
    }
    deactivateTask(task) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🛑 TaskService - Desativando task:', task.id, 'threadType:', task.threadType);
                if (this.googleCloudSchedulerService.isEnabled()) {
                    console.log('☁️ TaskService - Removendo job do Google Cloud Scheduler');
                    const metadata = task.metadata;
                    if (metadata === null || metadata === void 0 ? void 0 : metadata.gcloudJobName) {
                        const result = yield this.googleCloudSchedulerService.deleteScheduledTask(metadata.gcloudJobName);
                        if (result.success) {
                            console.log(`✅ TaskService - Job removido do Google Cloud Scheduler: ${metadata.gcloudJobName}`);
                        }
                        else {
                            console.error(`❌ TaskService - Erro ao remover job do Google Cloud Scheduler: ${result.error}`);
                        }
                    }
                }
                const scheduledQueues = yield this.prisma.taskQueue.findMany({
                    where: { taskId: task.id },
                });
                console.log(`🔍 TaskService - Encontradas ${scheduledQueues.length} TaskQueues para task ${task.id}`);
                const existingExecutions = yield this.prisma.taskExecution.findMany({
                    where: { taskId: task.id },
                    select: { id: true, status: true, taskQueueId: true },
                });
                console.log(`🔍 TaskService - Encontradas ${existingExecutions.length} TaskExecutions para task ${task.id}:`, existingExecutions.map((e) => ({
                    id: e.id,
                    status: e.status,
                    taskQueueId: e.taskQueueId,
                })));
                const queuedExecutions = existingExecutions.filter((e) => e.status === 'ENQUEUED');
                const pendingExecutions = existingExecutions.filter((e) => e.status === 'PENDING');
                const runningExecutions = existingExecutions.filter((e) => e.status === 'RUNNING');
                const completedExecutions = existingExecutions.filter((e) => ['COMPLETED', 'FAILED', 'CANCELLED', 'TIMEOUT'].includes(e.status));
                console.log(`📊 TaskService - Execuções na fila: ${queuedExecutions.length}, Execuções pendentes: ${pendingExecutions.length}, Execuções rodando: ${runningExecutions.length}, Execuções finalizadas: ${completedExecutions.length}`);
                if (scheduledQueues.length === 0 && queuedExecutions.length === 0) {
                    console.log('🔄 TaskService - Nenhuma TaskQueue ou TaskExecution na fila para remover');
                    return;
                }
                console.log(`🛑 TaskService - Removendo ${scheduledQueues.length} TaskQueues e ${queuedExecutions.length} TaskExecutions na fila (mantendo ${pendingExecutions.length} pendentes e ${runningExecutions.length} rodando)`);
                for (const queue of scheduledQueues) {
                    yield this.prisma.taskExecution.deleteMany({
                        where: {
                            taskQueueId: queue.id,
                            status: 'ENQUEUED',
                        },
                    });
                    yield this.prisma.taskQueue.delete({
                        where: { id: queue.id },
                    });
                }
                yield this.prisma.taskExecution.deleteMany({
                    where: {
                        taskId: task.id,
                        status: 'ENQUEUED',
                    },
                });
                console.log(`🛑 TaskService - ${scheduledQueues.length} TaskQueues e ${queuedExecutions.length} TaskExecutions na fila removidas (${pendingExecutions.length} pendentes e ${runningExecutions.length} rodando foram mantidas)`);
                const remainingExecutions = yield this.prisma.taskExecution.findMany({
                    where: { taskId: task.id },
                    select: { id: true, status: true },
                });
                console.log(`🔍 TaskService - TaskExecutions restantes após limpeza: ${remainingExecutions.length}`, remainingExecutions.map((e) => ({ id: e.id, status: e.status })));
                console.log('✅ TaskService - Task desativada com sucesso (mantendo execuções pendentes, rodando e finalizadas):', task.id);
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao desativar task:', error);
                throw error;
            }
        });
    }
    syncScheduledExecutions(oldTask, newTask) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 TaskService - Iniciando syncScheduledExecutions');
                console.log('📊 Old task:', {
                    id: oldTask.id,
                    frequency: oldTask.frequency,
                    maxRetries: oldTask.maxRetries,
                    retryDelay: oldTask.retryDelay,
                    timeout: oldTask.timeout,
                    agentId: oldTask.agentId,
                    squadId: oldTask.squadId,
                });
                console.log('📊 New task:', {
                    id: newTask.id,
                    frequency: newTask.frequency,
                    maxRetries: newTask.maxRetries,
                    retryDelay: newTask.retryDelay,
                    timeout: newTask.timeout,
                    agentId: newTask.agentId,
                    squadId: newTask.squadId,
                });
                console.log('📊 Old frequency stringified:', JSON.stringify(oldTask.frequency));
                console.log('📊 New frequency stringified:', JSON.stringify(newTask.frequency));
                console.log('📊 Frequency comparison (===):', oldTask.frequency === newTask.frequency);
                console.log('📊 Frequency comparison (JSON):', JSON.stringify(oldTask.frequency) !== JSON.stringify(newTask.frequency));
                const hasRelevantChanges = JSON.stringify(oldTask.frequency) !==
                    JSON.stringify(newTask.frequency) ||
                    oldTask.maxRetries !== newTask.maxRetries ||
                    oldTask.retryDelay !== newTask.retryDelay ||
                    oldTask.timeout !== newTask.timeout ||
                    oldTask.agentId !== newTask.agentId ||
                    oldTask.squadId !== newTask.squadId;
                console.log('📊 Has relevant changes:', hasRelevantChanges);
                console.log('📊 Changes breakdown:', {
                    frequencyChanged: JSON.stringify(oldTask.frequency) !==
                        JSON.stringify(newTask.frequency),
                    maxRetriesChanged: oldTask.maxRetries !== newTask.maxRetries,
                    retryDelayChanged: oldTask.retryDelay !== newTask.retryDelay,
                    timeoutChanged: oldTask.timeout !== newTask.timeout,
                    agentIdChanged: oldTask.agentId !== newTask.agentId,
                    squadIdChanged: oldTask.squadId !== newTask.squadId,
                });
                if (!hasRelevantChanges) {
                    console.log('🔄 TaskService - Nenhuma mudança relevante para sincronizar TaskQueues');
                    return;
                }
                const scheduledQueues = yield this.prisma.taskQueue.findMany({
                    where: {
                        taskId: newTask.id,
                    },
                });
                if (scheduledQueues.length === 0) {
                    console.log('🔄 TaskService - Nenhuma TaskQueue agendada para sincronizar');
                    return;
                }
                console.log(`🔄 TaskService - Sincronizando ${scheduledQueues.length} TaskQueues agendadas`);
                for (const queue of scheduledQueues) {
                    if (JSON.stringify(oldTask.frequency) !==
                        JSON.stringify(newTask.frequency)) {
                        console.log('🔄 TaskService - Frequência mudou, recriando TaskQueue');
                        const deletedExecutions = yield this.prisma.taskExecution.deleteMany({
                            where: {
                                taskQueueId: queue.id,
                                status: 'ENQUEUED',
                            },
                        });
                        console.log(`🔄 TaskService - Deletadas ${deletedExecutions.count} TaskExecutions ENQUEUED para recriar com nova frequência`);
                        yield this.prisma.taskQueue.delete({
                            where: { id: queue.id },
                        });
                        const newTaskQueue = yield this.prisma.taskQueue.create({
                            data: {
                                taskId: newTask.id,
                                scheduledAt: yield this.calculateNextExecution(newTask),
                                priority: this.calculatePriority(newTask),
                                isRecurring: this.isRecurring(newTask),
                                maxRetries: newTask.maxRetries,
                                timeout: newTask.timeout,
                                cronExpression: this.getCronExpression(newTask),
                            },
                        });
                        yield this.prisma.taskExecution.create({
                            data: {
                                taskId: newTask.id,
                                taskQueueId: newTaskQueue.id,
                                status: 'ENQUEUED',
                                scheduledAt: newTaskQueue.scheduledAt,
                                maxRetries: newTask.maxRetries,
                                timeout: newTask.timeout,
                            },
                        });
                        console.log('✅ TaskService - Nova TaskQueue criada:', newTaskQueue.id);
                    }
                    else {
                        yield this.prisma.taskQueue.update({
                            where: { id: queue.id },
                            data: {
                                maxRetries: newTask.maxRetries,
                                timeout: newTask.timeout,
                            },
                        });
                        const updatedExecutions = yield this.prisma.taskExecution.updateMany({
                            where: {
                                taskQueueId: queue.id,
                            },
                            data: {
                                maxRetries: newTask.maxRetries,
                                timeout: newTask.timeout,
                            },
                        });
                        console.log(`🔄 TaskService - Atualizadas ${updatedExecutions.count} TaskExecutions para TaskQueue ${queue.id}`);
                    }
                }
                console.log('✅ TaskService - TaskQueues sincronizadas com sucesso');
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao sincronizar TaskQueues:', error);
            }
        });
    }
    scheduleNextExecution(task) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!task.frequency) {
                    return;
                }
                if (typeof task.frequency === 'object' &&
                    !Array.isArray(task.frequency)) {
                    const freq = task.frequency;
                    if (!freq.cronExpression && (!freq.date || !freq.time)) {
                        return;
                    }
                }
                else if (Array.isArray(task.frequency) && task.frequency.length === 0) {
                    return;
                }
                const nextExecution = yield this.calculateNextExecution(task);
                const isRecurring = Array.isArray(task.frequency)
                    ? task.frequency.length > 0
                    : task.frequency.cronExpression !== undefined;
                const taskQueue = yield this.prisma.taskQueue.create({
                    data: {
                        taskId: task.id,
                        scheduledAt: nextExecution,
                        priority: this.calculatePriority(task),
                        isRecurring,
                        maxRetries: task.maxRetries,
                        timeout: task.timeout,
                        cronExpression: Array.isArray(task.frequency)
                            ? task.frequency[0]
                            : task.frequency.cronExpression,
                    },
                });
                yield this.prisma.taskExecution.create({
                    data: {
                        taskId: task.id,
                        taskQueueId: taskQueue.id,
                        status: 'ENQUEUED',
                        scheduledAt: taskQueue.scheduledAt,
                        maxRetries: task.maxRetries,
                        timeout: task.timeout,
                    },
                });
                yield this.prisma.task.update({
                    where: { id: task.id },
                    data: { nextExecutionAt: nextExecution },
                });
                console.log(`📅 TaskService - TaskQueue ${taskQueue.id} criada para task ${task.id} em ${nextExecution.toISOString()}`);
            }
            catch (error) {
                console.error(`❌ TaskService - Erro ao agendar task ${task.id}:`, error);
            }
        });
    }
    calculateNextExecution(task) {
        return __awaiter(this, void 0, void 0, function* () {
            let cronExpressions = [];
            if (task.frequency) {
                if (Array.isArray(task.frequency)) {
                    cronExpressions = task.frequency;
                }
                else if (typeof task.frequency === 'object') {
                    const freq = task.frequency;
                    if (freq.cronExpression) {
                        cronExpressions = [freq.cronExpression];
                    }
                    else if (freq.date && freq.time) {
                        const scheduledDate = new Date(`${freq.date}T${freq.time}`);
                        if (scheduledDate > new Date()) {
                            return scheduledDate;
                        }
                    }
                }
            }
            if (cronExpressions.length === 0) {
                const nextExecution = new Date();
                nextExecution.setTime(nextExecution.getTime() + 60 * 60 * 1000);
                console.warn('⚠️ Nenhuma frequência válida, agendando para 1 hora');
                return nextExecution;
            }
            const nextExecutions = cronExpressions
                .map((freq) => {
                try {
                    return this.parseSimpleCron(freq);
                }
                catch (_a) {
                    console.error(`❌ Cron inválido: ${freq}`);
                    return null;
                }
            })
                .filter((date) => date !== null);
            if (nextExecutions.length === 0) {
                throw new Error('Nenhuma frequência válida encontrada');
            }
            return new Date(Math.min(...nextExecutions.map((d) => d.getTime())));
        });
    }
    parseSimpleCron(cronExpression) {
        const now = new Date();
        const nextExecution = new Date(now);
        switch (cronExpression) {
            case '0 8 * * *':
                nextExecution.setHours(8, 0, 0, 0);
                if (nextExecution <= now) {
                    nextExecution.setDate(nextExecution.getDate() + 1);
                }
                break;
            case '0 */6 * * *':
                const currentHour = now.getHours();
                const nextHour = Math.ceil((currentHour + 1) / 6) * 6;
                nextExecution.setHours(nextHour, 0, 0, 0);
                if (nextExecution <= now) {
                    nextExecution.setHours(nextHour + 6, 0, 0, 0);
                }
                break;
            case '*/30 * * * *':
                const currentMinute = now.getMinutes();
                const nextMinute = Math.ceil((currentMinute + 1) / 30) * 30;
                if (nextMinute >= 60) {
                    nextExecution.setHours(nextExecution.getHours() + 1, 0, 0, 0);
                }
                else {
                    nextExecution.setMinutes(nextMinute, 0, 0);
                }
                break;
            default: {
                const minutePattern = /^\*\/\d+ \* \* \* \*$/;
                if (minutePattern.test(cronExpression)) {
                    const interval = parseInt(cronExpression.split(' ')[0].substring(2));
                    const currentMinute = now.getMinutes();
                    const nextMinute = Math.ceil((currentMinute + 1) / interval) * interval;
                    if (nextMinute >= 60) {
                        const nextHour = now.getHours() + Math.floor(nextMinute / 60);
                        const adjustedMinute = nextMinute % 60;
                        nextExecution.setHours(nextHour, adjustedMinute, 0, 0);
                        console.log(`📅 TaskService - Ajustando hora: ${now.getHours()}:${currentMinute} → ${nextHour}:${adjustedMinute}`);
                    }
                    else {
                        nextExecution.setMinutes(nextMinute, 0, 0);
                    }
                    console.log(`📅 TaskService - Agendando para a cada ${interval} minutos: ${nextExecution.toISOString()}`);
                }
                else {
                    nextExecution.setTime(now.getTime() + 60 * 60 * 1000);
                    console.warn(`⚠️ Padrão cron não reconhecido: ${cronExpression}, agendando para 1 hora`);
                }
                break;
            }
        }
        return nextExecution;
    }
    calculatePriority(task) {
        let priority = 0;
        if (task.agentId)
            priority += 10;
        if (task.squadId)
            priority += 20;
        if (task.frequency) {
            if (Array.isArray(task.frequency)) {
                priority += task.frequency.length * 5;
            }
            else if (typeof task.frequency === 'object') {
                const freq = task.frequency;
                if (freq.cronExpression || (freq.date && freq.time)) {
                    priority += 5;
                }
                if (freq.repeat) {
                    priority += 10;
                }
            }
        }
        switch (task.status) {
            case 'DRAFT':
                priority += 100;
                break;
            case 'ACTIVE':
                priority += 50;
                break;
            case 'FAILED':
                priority += 200;
                break;
        }
        return priority;
    }
    isRecurring(task) {
        if (!task.frequency)
            return false;
        if (Array.isArray(task.frequency)) {
            return task.frequency.length > 0;
        }
        if (typeof task.frequency === 'object') {
            const freq = task.frequency;
            return (freq.repeat === true ||
                freq.type === 'continuous' ||
                freq.type === 'cronJob');
        }
        return false;
    }
    getCronExpression(task) {
        if (!task.frequency)
            return null;
        if (Array.isArray(task.frequency)) {
            return task.frequency[0] || null;
        }
        if (typeof task.frequency === 'object') {
            const freq = task.frequency;
            return freq.cronExpression || null;
        }
        return null;
    }
    getNextTaskQueue() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const now = new Date();
                const taskQueue = yield this.prisma.taskQueue.findFirst({
                    where: {
                        scheduledAt: { lte: now },
                    },
                    include: {
                        task: {
                            include: {
                                agent: true,
                                squad: true,
                            },
                        },
                        executions: true,
                    },
                    orderBy: [{ priority: 'desc' }, { scheduledAt: 'asc' }],
                });
                return taskQueue;
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao buscar próxima TaskQueue:', error);
                return null;
            }
        });
    }
    startExecution(executionId, workerId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const execution = yield this.prisma.taskExecution.update({
                    where: { id: executionId },
                    data: {
                        status: 'RUNNING',
                        startedAt: new Date(),
                        workerId,
                    },
                });
                yield this.prisma.task.update({
                    where: { id: execution.taskId },
                    data: {
                        status: 'ACTIVE',
                        lastExecutionAt: new Date(),
                    },
                });
                return execution;
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao iniciar execução:', error);
                throw error;
            }
        });
    }
    completeExecution(executionId, result, threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const execution = yield this.prisma.taskExecution.findUnique({
                    where: { id: executionId },
                    include: {
                        taskQueue: true,
                        task: true,
                    },
                });
                if (!execution) {
                    throw new Error('Execução não encontrada');
                }
                const updatedExecution = yield this.prisma.taskExecution.update({
                    where: { id: executionId },
                    data: {
                        status: 'COMPLETED',
                        endedAt: new Date(),
                        result: Object.assign({ threadId, threadType: execution.task.threadType, executionTime: execution.startedAt
                                ? Date.now() - new Date(execution.startedAt).getTime()
                                : 0 }, result),
                    },
                });
                yield this.prisma.task.update({
                    where: { id: execution.taskId },
                    data: { status: 'ACTIVE' },
                });
                if (execution.taskQueue) {
                    yield this.processTaskQueueLifecycle(execution.taskQueue, execution.task);
                }
                console.log('✅ TaskService - Execução completada:', executionId);
                return updatedExecution;
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao completar execução:', error);
                throw error;
            }
        });
    }
    processTaskQueueLifecycle(taskQueue, task) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 TaskService - Processando ciclo de vida da TaskQueue:', taskQueue.id);
                yield this.prisma.taskQueue.delete({
                    where: { id: taskQueue.id },
                });
                console.log('🗑️ TaskService - TaskQueue executada removida:', taskQueue.id);
                if (task.isActive && task.frequency && task.frequency.type === 'cronJob') {
                    yield this.scheduleNextExecution(task);
                    console.log('📅 TaskService - Próxima execução agendada para task recorrente');
                }
            }
            catch (error) {
                console.error('❌ TaskService - Erro no ciclo de vida da TaskQueue:', error);
            }
        });
    }
    failExecution(executionId, error) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const execution = yield this.prisma.taskExecution.findUnique({
                    where: { id: executionId },
                    include: { task: true },
                });
                if (!execution) {
                    throw new Error('Execução não encontrada');
                }
                const retryCount = execution.retryCount;
                const maxRetries = execution.maxRetries;
                if (retryCount < maxRetries) {
                    const delay = Math.min(execution.task.retryDelay * Math.pow(2, retryCount), 3600);
                    const retryAt = new Date(Date.now() + delay * 1000);
                    yield this.prisma.taskExecution.update({
                        where: { id: executionId },
                        data: {
                            status: 'FAILED',
                            endedAt: new Date(),
                            error: `Retry ${retryCount + 1}/${maxRetries}: ${error}`,
                            retryCount: { increment: 1 },
                        },
                    });
                    const retryTaskQueue = yield this.prisma.taskQueue.create({
                        data: {
                            taskId: execution.taskId,
                            scheduledAt: retryAt,
                            priority: 200,
                            isRecurring: false,
                            maxRetries: execution.maxRetries,
                            timeout: execution.timeout,
                        },
                    });
                    yield this.prisma.taskExecution.create({
                        data: {
                            taskId: execution.taskId,
                            taskQueueId: retryTaskQueue.id,
                            status: 'ENQUEUED',
                            scheduledAt: retryTaskQueue.scheduledAt,
                            retryCount: retryCount + 1,
                            maxRetries: execution.maxRetries,
                            timeout: execution.timeout,
                        },
                    });
                    if (execution.taskQueueId) {
                        yield this.prisma.taskQueue.delete({
                            where: { id: execution.taskQueueId },
                        });
                        console.log(`🗑️ TaskService - TaskQueue atual removida após falha (retry): ${execution.taskQueueId}`);
                    }
                    console.log(`🔄 TaskService - Retry ${retryCount + 1}/${maxRetries} agendado para ${delay}s - TaskQueue: ${retryTaskQueue.id}`);
                }
                else {
                    yield this.prisma.taskExecution.update({
                        where: { id: executionId },
                        data: {
                            status: 'FAILED',
                            endedAt: new Date(),
                            error,
                        },
                    });
                    if (execution.taskQueueId) {
                        const taskQueue = yield this.prisma.taskQueue.findUnique({
                            where: { id: execution.taskQueueId },
                        });
                        if (taskQueue) {
                            yield this.processTaskQueueLifecycle(taskQueue, execution.task);
                        }
                    }
                    if (!execution.task.frequency ||
                        (Array.isArray(execution.task.frequency) &&
                            execution.task.frequency.length === 0)) {
                        yield this.prisma.task.update({
                            where: { id: execution.taskId },
                            data: { status: 'FAILED' },
                        });
                    }
                    console.log(`💀 TaskService - Execução ${executionId} falhou definitivamente após ${maxRetries} tentativas`);
                }
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao processar falha da execução:', error);
                throw error;
            }
        });
    }
    getQueueStatus() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const queueStats = yield this.prisma.taskQueue.groupBy({
                    by: ['isRecurring'],
                    _count: {
                        id: true,
                    },
                });
                const executionStats = yield this.prisma.taskExecution.groupBy({
                    by: ['status'],
                    where: {
                        status: { in: ['ENQUEUED', 'RUNNING'] },
                    },
                    _count: {
                        id: true,
                    },
                });
                const nextQueues = yield this.prisma.taskQueue.findMany({
                    take: 5,
                    orderBy: { scheduledAt: 'asc' },
                    include: {
                        task: {
                            select: { name: true, status: true },
                        },
                    },
                });
                const runningExecutions = yield this.prisma.taskExecution.findMany({
                    where: {
                        status: 'RUNNING',
                    },
                    take: 5,
                    include: {
                        task: {
                            select: { name: true, status: true },
                        },
                    },
                });
                return {
                    queueStats,
                    executionStats,
                    nextQueues,
                    runningExecutions,
                };
            }
            catch (error) {
                console.error('❌ TaskService - Erro ao buscar status da fila:', error);
                throw error;
            }
        });
    }
    reactivateTask(taskId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log(`🔄 TaskService - Reativando task ${taskId}`);
                const task = yield this.prisma.task.findUnique({
                    where: { id: taskId },
                    include: {
                        agent: true,
                        squad: true,
                    },
                });
                if (!task) {
                    throw new common_1.NotFoundException(`Task com ID ${taskId} não encontrada`);
                }
                const existingQueue = yield this.prisma.taskQueue.findFirst({
                    where: { taskId },
                    include: {
                        executions: {
                            where: { status: 'ENQUEUED' },
                        },
                    },
                });
                if (existingQueue && existingQueue.executions.length > 0) {
                    console.log(`⚠️ TaskService - Task ${taskId} já possui execução ENQUEUED`);
                    return {
                        message: 'Task já possui execução agendada',
                        taskQueueId: existingQueue.id,
                    };
                }
                if (task.frequency && task.isActive) {
                    yield this.scheduleNextExecution(task);
                    console.log(`✅ TaskService - Task ${taskId} reativada com sucesso`);
                    return {
                        message: 'Task reativada com sucesso',
                        taskId,
                    };
                }
                else {
                    const result = yield this.execute(taskId);
                    console.log(`✅ TaskService - Task ${taskId} executada imediatamente`);
                    return Object.assign(Object.assign({}, result), { message: 'Task executada imediatamente' });
                }
            }
            catch (error) {
                console.error(`❌ TaskService - Erro ao reativar task ${taskId}:`, error);
                throw error;
            }
        });
    }
    scheduleTask(taskId_1, scheduledAt_1) {
        return __awaiter(this, arguments, void 0, function* (taskId, scheduledAt, priority = 0) {
            try {
                console.log(`📅 TaskService - Agendando task ${taskId} para ${scheduledAt.toISOString()}`);
                const task = yield this.prisma.task.findUnique({
                    where: { id: taskId },
                });
                if (!task) {
                    throw new common_1.NotFoundException(`Task com ID ${taskId} não encontrada`);
                }
                const taskQueue = yield this.prisma.taskQueue.create({
                    data: {
                        taskId,
                        scheduledAt,
                        priority,
                        isRecurring: false,
                        maxRetries: task.maxRetries,
                        timeout: task.timeout,
                    },
                });
                const execution = yield this.prisma.taskExecution.create({
                    data: {
                        taskId,
                        taskQueueId: taskQueue.id,
                        status: 'ENQUEUED',
                        scheduledAt: taskQueue.scheduledAt,
                        maxRetries: task.maxRetries,
                        timeout: task.timeout,
                    },
                });
                console.log(`✅ TaskService - TaskQueue ${taskQueue.id} e Execução ${execution.id} criadas`);
                return {
                    taskQueue,
                    execution,
                };
            }
            catch (error) {
                console.error(`❌ TaskService - Erro ao agendar task ${taskId}:`, error);
                throw error;
            }
        });
    }
};
exports.TaskService = TaskService;
exports.TaskService = TaskService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        google_cloud_scheduler_service_1.GoogleCloudSchedulerService])
], TaskService);
//# sourceMappingURL=task.service.js.map