import { Injectable, Logger } from '@nestjs/common';

/**
 * ⚠️ ATENÇÃO: Este é um serviço de fila LOCAL EM MEMÓRIA
 * 
 * Para PRODUÇÃO, você DEVE migrar para uma solução distribuída como:
 * - Redis (recomendado para simplicidade)
 * - RabbitMQ (para casos mais complexos)
 * - AWS SQS (para ambiente cloud)
 * - Apache Kafka (para alto volume)
 * 
 * Esta implementação local:
 * ✅ Resolve race conditions em instância única
 * ❌ NÃO funciona com múltiplas instâncias da aplicação
 * ❌ Perde dados se a aplicação reiniciar
 * ❌ NÃO escalável horizontalmente
 */

export interface QueueTask<T = any> {
    id: string;
    key: string; // Chave única para agrupamento/deduplicação
    data: T;
    attempts: number;
    maxAttempts: number;
    createdAt: Date;
    processor: (data: T) => Promise<any>;
}

@Injectable()
export class LocalQueueService {
    private readonly logger = new Logger(LocalQueueService.name);
    private readonly queues = new Map<string, QueueTask[]>();
    private readonly processing = new Set<string>();

    constructor() {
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

    /**
     * Adiciona uma tarefa à fila
     * IMPORTANTE: Não deduplica mais - todas as mensagens devem ser processadas
     */
    async addTask<T>(
        queueName: string,
        key: string,
        data: T,
        processor: (data: T) => Promise<any>,
        maxAttempts: number = 3
    ): Promise<void> {
        if (!this.queues.has(queueName)) {
            this.queues.set(queueName, []);
        }

        const queue = this.queues.get(queueName)!;

        // Gera ID único para cada tarefa (mesmo que a chave seja igual)
        const taskId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const task: QueueTask<T> = {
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

        // Usar setImmediate para garantir que o processamento aconteça no próximo tick
        // Isso evita problemas de concorrência
        setImmediate(() => {
            this.processQueue(queueName);
        });
    }

    /**
     * Processa as tarefas da fila sequencialmente
     */
    private async processQueue(queueName: string): Promise<void> {
        if (this.processing.has(queueName)) {
            this.logger.debug(`🔒 Fila ${queueName} já está sendo processada, aguardando...`);
            return; // Já está sendo processado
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

            // 🔄 Ordenar fila por timestamp para garantir processamento cronológico
            queue.sort((a, b) => {
                // Extrair timestamp da chave: message:timestamp:...
                const timestampA = this.extractTimestampFromKey(a.key);
                const timestampB = this.extractTimestampFromKey(b.key);
                return timestampA - timestampB;
            });

            // Log das tarefas ordenadas
            this.logger.debug(`📋 Fila ${queueName} ordenada cronologicamente:`);
            queue.forEach((task, index) => {
                const timestamp = this.extractTimestampFromKey(task.key);
                this.logger.debug(`  ${index + 1}. ${task.key} (timestamp: ${timestamp})`);
            });

            let processedCount = 0;
            const totalTasks = queue.length;

            while (queue.length > 0) {
                const task = queue.shift()!;
                processedCount++;

                try {
                    this.logger.debug(`📤 [${processedCount}/${totalTasks}] Processando: ${task.key} (ID: ${task.id})`);
                    const startTime = Date.now();

                    await task.processor(task.data);

                    const duration = Date.now() - startTime;
                    this.logger.debug(`✅ [${processedCount}/${totalTasks}] Sucesso: ${task.key} (${duration}ms)`);
                } catch (error) {
                    task.attempts++;
                    this.logger.error(`❌ [${processedCount}/${totalTasks}] Erro: ${task.key} (tentativa ${task.attempts}/${task.maxAttempts}):`, error);

                    if (task.attempts < task.maxAttempts) {
                        // Recoloca a tarefa no final da fila para retry
                        queue.push(task);
                        processedCount--; // Decrementar pois não foi processada com sucesso
                        this.logger.warn(`🔄 Tarefa ${task.key} recolocada na fila para retry (tentativa ${task.attempts + 1}/${task.maxAttempts})`);
                    } else {
                        this.logger.error(`💀 Tarefa ${task.key} falhou após ${task.maxAttempts} tentativas. DESCARTADA!`);
                    }
                }
            }

            this.logger.debug(`🏁 Processamento da fila ${queueName} concluído. Processadas: ${processedCount}/${totalTasks} tarefas`);
        } finally {
            this.processing.delete(queueName);
            this.logger.debug(`🔓 Fila ${queueName} liberada para processamento`);
        }
    }

    /**
     * Extrai timestamp da chave da mensagem para ordenação
     * Formato da chave: message:timestamp:messageId:phone:workspace
     */
    private extractTimestampFromKey(key: string): number {
        try {
            const parts = key.split(':');
            if (parts.length >= 2 && parts[0] === 'message') {
                const timestamp = parseInt(parts[1], 10);
                return isNaN(timestamp) ? 0 : timestamp;
            }
            return 0;
        } catch (error) {
            this.logger.warn(`Erro ao extrair timestamp da chave ${key}:`, error);
            return 0;
        }
    }

    /**
     * Retorna o status detalhado das filas (para debugging)
     */
    getQueueStatus(): Record<string, { pending: number; processing: boolean; tasks: Array<{ key: string; id: string; attempts: number; timestamp: number }> }> {
        const status: Record<string, { pending: number; processing: boolean; tasks: Array<{ key: string; id: string; attempts: number; timestamp: number }> }> = {};

        for (const [queueName, queue] of this.queues.entries()) {
            status[queueName] = {
                pending: queue.length,
                processing: this.processing.has(queueName),
                tasks: queue.map(task => ({
                    key: task.key,
                    id: task.id,
                    attempts: task.attempts,
                    timestamp: this.extractTimestampFromKey(task.key)
                })).sort((a, b) => a.timestamp - b.timestamp) // Ordenar por timestamp
            };
        }

        return status;
    }

    /**
     * Retorna estatísticas detalhadas da fila
     */
    getQueueStats(): {
        totalQueues: number;
        totalTasks: number;
        processingQueues: number;
        queueDetails: Record<string, any>;
    } {
        let totalTasks = 0;
        const queueDetails: Record<string, any> = {};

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

    /**
     * Limpa uma fila específica
     */
    clearQueue(queueName: string): void {
        this.queues.delete(queueName);
        this.processing.delete(queueName);
        this.logger.debug(`Fila '${queueName}' limpa`);
    }

    /**
     * Limpa todas as filas
     */
    clearAllQueues(): void {
        this.queues.clear();
        this.processing.clear();
        this.logger.debug('Todas as filas foram limpas');
    }
}