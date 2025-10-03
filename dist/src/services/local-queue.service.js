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
var LocalQueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalQueueService = void 0;
const common_1 = require("@nestjs/common");
let LocalQueueService = LocalQueueService_1 = class LocalQueueService {
    constructor() {
        this.logger = new common_1.Logger(LocalQueueService_1.name);
        this.queues = new Map();
        this.processing = new Set();
        this.logger.warn(`
        🚨 USANDO FILA LOCAL EM MEMÓRIA 🚨
        
        Esta implementação é apenas para desenvolvimento/teste!
        
        Para PRODUÇÃO, migre para:
        - Redis: npm install ioredis @nestjs/bull bull
        - RabbitMQ: npm install @nestjs/microservices amqplib
        - AWS SQS: npm install @aws-sdk/client-sqs
        
        Documentação: https://docs.nestjs.com/techniques/queues
        `);
    }
    addTask(queueName_1, key_1, data_1, processor_1) {
        return __awaiter(this, arguments, void 0, function* (queueName, key, data, processor, maxAttempts = 3) {
            if (!this.queues.has(queueName)) {
                this.queues.set(queueName, []);
            }
            const queue = this.queues.get(queueName);
            const taskId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const task = {
                id: taskId,
                key,
                data,
                attempts: 0,
                maxAttempts,
                createdAt: new Date(),
                processor
            };
            queue.push(task);
            this.logger.debug(`📥 Tarefa adicionada à fila '${queueName}': ${key} (ID: ${taskId}) - Total na fila: ${queue.length}`);
            setImmediate(() => {
                this.processQueue(queueName);
            });
        });
    }
    processQueue(queueName) {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.processing.has(queueName)) {
                this.logger.debug(`🔒 Fila ${queueName} já está sendo processada, aguardando...`);
                return;
            }
            this.processing.add(queueName);
            this.logger.debug(`🚀 Iniciando processamento da fila ${queueName}`);
            try {
                const queue = this.queues.get(queueName);
                if (!queue) {
                    this.logger.debug(`📭 Fila ${queueName} não encontrada ou vazia`);
                    return;
                }
                if (queue.length === 0) {
                    this.logger.debug(`📭 Fila ${queueName} está vazia`);
                    return;
                }
                this.logger.debug(`📊 Fila ${queueName} contém ${queue.length} tarefas antes da ordenação`);
                queue.sort((a, b) => {
                    const timestampA = this.extractTimestampFromKey(a.key);
                    const timestampB = this.extractTimestampFromKey(b.key);
                    return timestampA - timestampB;
                });
                this.logger.debug(`📋 Fila ${queueName} ordenada cronologicamente:`);
                queue.forEach((task, index) => {
                    const timestamp = this.extractTimestampFromKey(task.key);
                    this.logger.debug(`  ${index + 1}. ${task.key} (timestamp: ${timestamp})`);
                });
                let processedCount = 0;
                const totalTasks = queue.length;
                while (queue.length > 0) {
                    const task = queue.shift();
                    processedCount++;
                    try {
                        this.logger.debug(`📤 [${processedCount}/${totalTasks}] Processando: ${task.key} (ID: ${task.id})`);
                        const startTime = Date.now();
                        yield task.processor(task.data);
                        const duration = Date.now() - startTime;
                        this.logger.debug(`✅ [${processedCount}/${totalTasks}] Sucesso: ${task.key} (${duration}ms)`);
                    }
                    catch (error) {
                        task.attempts++;
                        this.logger.error(`❌ [${processedCount}/${totalTasks}] Erro: ${task.key} (tentativa ${task.attempts}/${task.maxAttempts}):`, error);
                        if (task.attempts < task.maxAttempts) {
                            queue.push(task);
                            processedCount--;
                            this.logger.warn(`🔄 Tarefa ${task.key} recolocada na fila para retry (tentativa ${task.attempts + 1}/${task.maxAttempts})`);
                        }
                        else {
                            this.logger.error(`💀 Tarefa ${task.key} falhou após ${task.maxAttempts} tentativas. DESCARTADA!`);
                        }
                    }
                }
                this.logger.debug(`🏁 Processamento da fila ${queueName} concluído. Processadas: ${processedCount}/${totalTasks} tarefas`);
            }
            finally {
                this.processing.delete(queueName);
                this.logger.debug(`🔓 Fila ${queueName} liberada para processamento`);
            }
        });
    }
    extractTimestampFromKey(key) {
        try {
            const parts = key.split(':');
            if (parts.length >= 2 && parts[0] === 'message') {
                const timestamp = parseInt(parts[1], 10);
                return isNaN(timestamp) ? 0 : timestamp;
            }
            return 0;
        }
        catch (error) {
            this.logger.warn(`Erro ao extrair timestamp da chave ${key}:`, error);
            return 0;
        }
    }
    getQueueStatus() {
        const status = {};
        for (const [queueName, queue] of this.queues.entries()) {
            status[queueName] = {
                pending: queue.length,
                processing: this.processing.has(queueName),
                tasks: queue.map(task => ({
                    key: task.key,
                    id: task.id,
                    attempts: task.attempts,
                    timestamp: this.extractTimestampFromKey(task.key)
                })).sort((a, b) => a.timestamp - b.timestamp)
            };
        }
        return status;
    }
    getQueueStats() {
        let totalTasks = 0;
        const queueDetails = {};
        for (const [queueName, queue] of this.queues.entries()) {
            totalTasks += queue.length;
            queueDetails[queueName] = {
                pending: queue.length,
                processing: this.processing.has(queueName),
                oldestTask: queue.length > 0 ? queue[0].createdAt : null,
                newestTask: queue.length > 0 ? queue[queue.length - 1].createdAt : null,
            };
        }
        return {
            totalQueues: this.queues.size,
            totalTasks,
            processingQueues: this.processing.size,
            queueDetails
        };
    }
    clearQueue(queueName) {
        this.queues.delete(queueName);
        this.processing.delete(queueName);
        this.logger.debug(`Fila '${queueName}' limpa`);
    }
    clearAllQueues() {
        this.queues.clear();
        this.processing.clear();
        this.logger.debug('Todas as filas foram limpas');
    }
};
exports.LocalQueueService = LocalQueueService;
exports.LocalQueueService = LocalQueueService = LocalQueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LocalQueueService);
//# sourceMappingURL=local-queue.service.js.map