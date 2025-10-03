import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Thread } from '@prisma/client';
import {
  getTaskWorkerConfig,
  TaskWorkerConfig,
} from '../../config/task-worker.config';
import { PrismaService } from '../../prisma/prisma.service';
import { AgentVoltService } from '../../services/agent-volt.service';
import { GoogleCloudSchedulerService } from '../../services/google-cloud-scheduler.service';
import { ChatStreamingService, StructuredStreamResponse } from '../chat/chat-streaming.service';
import { AgentWithPayload } from '../chat/chat.service';
import { TaskService } from './task.service';

@Injectable()
export class TaskWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TaskWorkerService.name);
  private readonly workerId = `worker-${process.pid}-${Date.now()}`;
  private config: TaskWorkerConfig;
  private interval: NodeJS.Timeout | null = null;
  private isRunning = false;
  private currentExecutions = new Set<string>();

  constructor(
    private readonly taskService: TaskService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly agentVoltService: AgentVoltService,
    private readonly chatStreamingService: ChatStreamingService,
    private readonly googleCloudSchedulerService: GoogleCloudSchedulerService,
  ) {
    this.config = getTaskWorkerConfig(configService);
  }

  async onModuleInit() {
    if (this.config.enabled && !this.config.useGoogleCloudScheduler) {
      this.logger.log('🚀 TaskWorker - Iniciando worker interno de tasks...');
      this.startWorker();
    } else if (this.config.useGoogleCloudScheduler) {
      this.logger.log('☁️ TaskWorker - Usando Google Cloud Scheduler, worker interno desabilitado');
    } else {
      this.logger.log('⏸️ TaskWorker - Worker desabilitado pela configuração');
    }
  }

  async onModuleDestroy() {
    this.logger.log('🛑 TaskWorker - Parando worker...');
    this.stopWorker();
  }

  private startWorker() {
    if (this.interval) {
      this.logger.warn('⚠️ TaskWorker - Worker já está rodando');
      return;
    }

    this.logger.log(
      `🔄 TaskWorker - Iniciando processamento a cada ${this.config.interval}ms`,
    );

    this.interval = setInterval(async () => {
      await this.processQueue();
    }, this.config.interval);
  }

  private stopWorker() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      this.logger.log('✅ TaskWorker - Worker parado');
    }
  }

  private async processQueue() {
    if (this.isRunning) {
      this.logger.debug(
        '⏳ TaskWorker - Processamento já em andamento, pulando...',
      );
      return;
    }

    if (this.currentExecutions.size >= this.config.maxConcurrent) {
      this.logger.debug(
        `⏳ TaskWorker - Limite de execuções concorrentes atingido (${this.currentExecutions.size}/${this.config.maxConcurrent})`,
      );
      return;
    }

    this.isRunning = true;

    try {
      const taskQueue = await this.taskService.getNextTaskQueue();

      if (!taskQueue) {
        this.logger.debug('📭 TaskWorker - Nenhuma TaskQueue pendente');
        return;
      }

      // Buscar execução ENQUEUED associada à TaskQueue
      const execution = taskQueue.executions.find(
        (exec) => exec.status === 'ENQUEUED',
      );

      if (!execution) {
        this.logger.warn(
          `⚠️ TaskWorker - Entrando no if de execuções RUNNING`,
        );
        // Verificar se há execuções RUNNING e marcá-las como FAILED apenas após timeout
        if (taskQueue.executions && taskQueue.executions.length > 0) {
          const runningExecutions = taskQueue.executions.filter(
            (exec: any) => exec.status === 'RUNNING'
          );

          if (runningExecutions.length > 0) {
            // Verificar timeout de 10 minutos (600000 ms) para cada execução RUNNING
            const now = new Date();
            const timeoutMs = 10 * 60 * 1000; // 10 minutos em milissegundos
            
            for (const runningExecution of runningExecutions) {
              const executionStartTime = new Date(runningExecution.startedAt);
              const timeElapsed = now.getTime() - executionStartTime.getTime();
              
              if (timeElapsed >= timeoutMs) {
                this.logger.warn(
                  `⚠️ TaskWorker - Execução ${runningExecution.id} excedeu timeout de 10 minutos (${Math.round(timeElapsed / 1000 / 60)} min) - marcando como FAILED`,
                );
                
                await this.taskService.failExecution(
                  runningExecution.id,
                  'Execução excedeu timeout de 10 minutos'
                );
              } else {
                this.logger.log(
                  `⏳ TaskWorker - Execução ${runningExecution.id} ainda dentro do timeout (${Math.round((timeoutMs - timeElapsed) / 1000 / 60)} min restantes)`,
                );
              }
            }
          } else {
            // Finalizar ciclo de vida da TaskQueue sem execução
            await this.taskService.processTaskQueueLifecycle(taskQueue, taskQueue.task);
            this.logger.warn(
              `⚠️ TaskWorker - TaskQueue ${taskQueue.id} sem execução ENQUEUED - finalizando ciclo de vida`,
            );
          }
        }
        
        return;
      }

      this.logger.log(
        `🎯 TaskWorker - Processando TaskQueue ${taskQueue.id} / Execução ${execution.id} da task ${taskQueue.task.name}`,
      );

      // Adicionar à lista de execuções ativas
      this.currentExecutions.add(execution.id);

      // Processar em background com task incluída
      this.processExecution(execution, taskQueue.task).finally(() => {
        this.currentExecutions.delete(execution.id);
      });
    } catch (error) {
      this.logger.error('❌ TaskWorker - Erro ao processar fila:', error);
    } finally {
      this.isRunning = false;
    }
  }

  private async processExecution(execution: any, task: any) {
    try {
      // Iniciar execução
      await this.taskService.startExecution(execution.id, this.workerId);

      this.logger.log(`▶️ TaskWorker - Execução ${execution.id} iniciada`);

      // Executar a task com os dados da task incluídos
      const result = await this.executeTask(execution, task);

      // Completar execução
      await this.taskService.completeExecution(execution.id, result);

      this.logger.log(
        `✅ TaskWorker - Execução ${execution.id} concluída com sucesso`,
      );
    } catch (error) {
      this.logger.error(
        `❌ TaskWorker - Erro na execução ${execution.id}:`,
        error,
      );

      // Detectar se é timeout de streaming e personalizar mensagem
      let errorMessage = error.message;
      if (error.message && error.message.includes('Streaming timeout')) {
        errorMessage = `Stream timeout: VoltAgent não respondeu por mais de 2 minutos`;
        this.logger.error(`❌ TaskWorker - Stream timeout na execução ${execution.id}`);
      }

      // Marcar como falha
      await this.taskService.failExecution(execution.id, errorMessage);
    }
  }

  private async executeTask(execution: any, task: any) {
    const startTime = Date.now();

    try {
      // Aqui você implementaria a lógica específica de execução
      // Por exemplo, chamar o Agno para executar agentes

      if (task.agentId) {
        return await this.executeAgentTask(execution, task);
      } else if (task.squadId) {
        return await this.executeSquadTask(execution, task);
      } else {
        return await this.executeGenericTask(execution, task);
      }
    } catch (error) {
      this.logger.error(
        `❌ TaskWorker - Erro ao executar task ${execution.taskId}:`,
        error,
      );
      throw error;
    } finally {
      const executionTime = Date.now() - startTime;
      this.logger.log(
        `⏱️ TaskWorker - Execução ${execution.id} levou ${executionTime}ms`,
      );
    }
  }

  private async executeAgentTask(execution: any, task: any) {
    this.logger.log(
      `🤖 TaskWorker - Executando task com agente ${task.agentId} (threadType: ${task.threadType})`,
      {
        agentId: task.agentId,
        threadType: task.threadType,
        taskId: task.id,
        executionId: execution.id,
      },
    );

    // Buscar informações do agente
    const agent = await this.chatStreamingService.getAgent({ agentId: task.agentId });

    if (!agent) {
      throw new Error(`Agente não encontrado: ${task.agentId}`);
    }

    // Verificar se o agente está ativo
    if (agent.status !== 'ACTIVE') {
      throw new Error(`Agente não está ativo: ${task.agentId}`);
    }

    // Executar o agente baseado no framework
    const agentResponse = await this.executeAgentByFramework(
      task,
      agent,
      execution,
    );

    const executionTime = execution.startedAt
      ? Date.now() - new Date(execution.startedAt).getTime()
      : 0;

    // Criar threads reais no banco de dados baseado no threadType
    let threadIds: string[] = [];
    switch (task.threadType) {
      case 'SINGLE': {
        // Para SINGLE, verificar se já existe uma thread para esta task
        let singleThread = await this.prisma.thread.findFirst({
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
          // Criar uma nova thread persistente se não existir
          this.logger.log(
            `🆕 TaskWorker - Criando nova thread SINGLE para agent task ${task.id}`,
          );
          singleThread = await this.prisma.thread.create({
            data: {
              title: `Thread do Agente ${task.agentId}`,
              type: 'GENERIC',
              status: 'RUNNING',
              taskExecutionId: execution.id,
              metadata: {
                taskId: task.id, // Importante: vincular à task, não à execução
                agentId: task.agentId,
                threadType: 'SINGLE',
                executionId: execution.id,
                createdAt: new Date().toISOString(),
              },
              // Criar ThreadMember para o agente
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
        } else {
          // Reutilizar thread existente
          this.logger.log(
            `🔄 TaskWorker - Reutilizando thread SINGLE existente ${singleThread.id} para agent task ${task.id}`,
          );

          // Atualizar o taskExecutionId para a execução atual
          await this.prisma.thread.update({
            where: { id: singleThread.id },
            data: {
              taskExecutionId: execution.id,
              metadata: {
                ...(singleThread.metadata as any),
                lastExecutionId: execution.id,
                lastExecutionAt: new Date().toISOString(),
              },
            },
          });
        }

        // Criar dialogs para a execução da task
        await this.createTaskDialogs(
          singleThread,
          task,
          agent,
          execution,
          agentResponse,
        );

        threadIds = [singleThread!.id];
        break;
      }
      case 'PER_EXECUTION': {
        // Para PER_EXECUTION, criar uma nova thread para cada execução
        this.logger.log(
          `🆕 TaskWorker - Criando nova thread PER_EXECUTION para execução ${execution.id}`,
        );
        const perExecutionThread = await this.prisma.thread.create({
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
            // Criar ThreadMember para o agente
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

        // Criar dialogs para a execução da task
        await this.createTaskDialogs(
          perExecutionThread,
          task,
          agent,
          execution,
          agentResponse,
        );

        threadIds = [perExecutionThread.id];
        break;
      }
      case 'MULTIPLE': {
        // Para MULTIPLE, inicialmente criar uma thread (igual a PER_EXECUTION)
        // A quantidade de threads será definida pelas instruções do agente
        this.logger.log(
          `🆕 TaskWorker - Criando thread inicial MULTIPLE para execução ${execution.id}`,
        );
        const initialThread = await this.prisma.thread.create({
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
              // Flag para indicar que esta é uma thread MULTIPLE que pode gerar outras threads
              isMultipleThread: true,
            },
            // Criar ThreadMember para o agente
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

        // Criar dialogs para a thread inicial
        await this.createTaskDialogs(
          initialThread,
          task,
          agent,
          execution,
          agentResponse,
        );

        // Nota: O agente pode criar threads adicionais baseado nas instruções
        // Essas threads adicionais serão criadas durante a execução do agente
        // e vinculadas à mesma TaskExecution

        threadIds = [initialThread.id];
        break;
      }
      default: {
        // Thread padrão
        const defaultThread = await this.prisma.thread.create({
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

    this.logger.log(
      `✅ TaskWorker - Criadas ${threadIds.length} threads para execução ${execution.id}`,
    );

    return {
      type: 'AGENT',
      agentId: task.agentId,
      threadType: task.threadType,
      threadIds,
      message: `Task executada com sucesso via agente (${threadIds.length} threads criadas)`,
      executionTime,
    };
  }

  private async executeSquadTask(execution: any, task: any) {
    this.logger.log(
      `👥 TaskWorker - Executando task com squad ${task.squadId} (threadType: ${task.threadType})`,
    );

    // Aqui você implementaria a chamada para o Agno com squad
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const executionTime = execution.startedAt
      ? Date.now() - new Date(execution.startedAt).getTime()
      : 0;

    // Criar threads reais no banco de dados baseado no threadType
    let threadIds: string[] = [];
    switch (task.threadType) {
      case 'SINGLE':
        const singleThread = await this.prisma.thread.create({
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
        const perExecutionThread = await this.prisma.thread.create({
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
        const multipleThreads = await Promise.all([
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
        const defaultThread = await this.prisma.thread.create({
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

    this.logger.log(
      `✅ TaskWorker - Criadas ${threadIds.length} threads de squad para execução ${execution.id}`,
    );

    return {
      type: 'squad',
      squadId: task.squadId,
      threadType: task.threadType,
      threadIds,
      message: `Task executada com sucesso via squad (${threadIds.length} threads criadas)`,
      executionTime,
    };
  }

  private async executeGenericTask(execution: any, task: any) {
    this.logger.log(
      `🔧 TaskWorker - Executando task genérica (threadType: ${task.threadType})`,
    );

    // Aqui você implementaria lógica customizada
    await new Promise((resolve) => setTimeout(resolve, 500));

    const executionTime = execution.startedAt
      ? Date.now() - new Date(execution.startedAt).getTime()
      : 0;

    // Criar threads reais no banco de dados baseado no threadType
    let threadIds: string[] = [];
    switch (task.threadType) {
      case 'SINGLE':
        const singleThread = await this.prisma.thread.create({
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
        const perExecutionThread = await this.prisma.thread.create({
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
        const multipleThreads = await Promise.all([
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
        const defaultThread = await this.prisma.thread.create({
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

    this.logger.log(
      `✅ TaskWorker - Criadas ${threadIds.length} threads genéricas para execução ${execution.id}`,
    );

    return {
      type: 'generic',
      threadType: task.threadType,
      threadIds,
      message: `Task genérica executada com sucesso (${threadIds.length} threads criadas)`,
      executionTime,
    };
  }

  // Métodos públicos para controle
  async enableWorker() {
    this.logger.log('🔄 TaskWorker - Habilitando worker...');
    this.config.enabled = true;
    this.startWorker();
  }

  async disableWorker() {
    this.logger.log('🔄 TaskWorker - Desabilitando worker...');
    this.config.enabled = false;
    this.stopWorker();
  }

  async getWorkerStatus() {
    return {
      enabled: this.config.enabled,
      isRunning: this.isRunning,
      currentExecutions: this.currentExecutions.size,
      maxConcurrent: this.config.maxConcurrent,
      workerId: this.workerId,
      interval: this.config.interval,
      timeout: this.config.timeout,
    };
  }

  async getCurrentExecutions() {
    return Array.from(this.currentExecutions);
  }

  /**
   * Executa uma TaskExecution específica (para Google Cloud Scheduler)
   */
  async executeTaskExecution(execution: any) {
    this.logger.log(`🎯 TaskWorker - Executando TaskExecution ${execution.id} via Google Cloud`);

    try {
      // Executar a task
      const result = await this.executeTask(execution, execution.task);

      // Marcar como concluída
      await this.prisma.taskExecution.update({
        where: { id: execution.id },
        data: {
          status: 'COMPLETED',
          endedAt: new Date(),
          result: JSON.stringify(result),
        },
      });

      this.logger.log(`✅ TaskWorker - TaskExecution ${execution.id} executada com sucesso via Google Cloud`);

      return result;
    } catch (error) {
      this.logger.error(`❌ TaskWorker - Erro na TaskExecution ${execution.id}:`, error);

      // Marcar como falhou
      await this.prisma.taskExecution.update({
        where: { id: execution.id },
        data: {
          status: 'FAILED',
          endedAt: new Date(),
          error: error.message || 'Erro desconhecido',
        },
      });

      throw error;
    }
  }

  /**
   * Executa o worker manualmente (para testes e botão "Executar")
   */
  async runWorker() {
    this.logger.log('🚀 TaskWorker - Executando worker manualmente');

    let processedExecutions = 0;
    let failedExecutions = 0;

    try {
      // Buscar todas as execuções pendentes
      const pendingExecutions = await this.prisma.taskExecution.findMany({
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
        take: 10, // Processar até 10 execuções por vez
      });

      this.logger.log(`📋 TaskWorker - Encontradas ${pendingExecutions.length} execuções pendentes`);

      if (pendingExecutions.length === 0) {
        return {
          processedExecutions: 0,
          failedExecutions: 0,
          message: 'Nenhuma execução pendente encontrada',
        };
      }

      // Processar cada execução
      for (const execution of pendingExecutions) {
        try {
          this.logger.log(`🔄 TaskWorker - Processando execução ${execution.id}`);

          // Marcar como em execução
          await this.prisma.taskExecution.update({
            where: { id: execution.id },
            data: {
              status: 'RUNNING',
              startedAt: new Date(),
            },
          });

          // Executar a task
          await this.executeTask(execution, execution.task);

          // Marcar como concluída
          await this.prisma.taskExecution.update({
            where: { id: execution.id },
            data: {
              status: 'COMPLETED',
              endedAt: new Date(),
            },
          });

          processedExecutions++;
          this.logger.log(`✅ TaskWorker - Execução ${execution.id} concluída com sucesso`);

        } catch (error) {
          failedExecutions++;
          this.logger.error(`❌ TaskWorker - Erro na execução ${execution.id}:`, error);

          // Marcar como falhou
          await this.prisma.taskExecution.update({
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

    } catch (error) {
      this.logger.error('❌ TaskWorker - Erro na execução manual:', error);
      throw error;
    }
  }

  /**
   * Executa o agente baseado no framework (Agno ou VoltAgent)
   */
  private async executeAgentByFramework(
    task: any,
    agent: AgentWithPayload,
    execution: any,
  ): Promise<StructuredStreamResponse> {
    this.logger.log(`🚀 TaskWorker - Executando agente`, {
      agentId: agent.id,
      agentName: agent.name,
      framework: agent.framework,
      taskId: task.id,
    });

    // Roteamento baseado no framework do agente
    switch (agent.framework) {
      case 'VOLTAGENT':
        return await this.executeWithAgentVolt(
          agent,
          task.instructions || 'Execute a tarefa conforme as instruções.',
          'task-execution',
          execution.id,
        );

      case 'AGNO':
      default:
        return await this.executeWithAgno(
          agent,
          task.instructions || 'Execute a tarefa conforme as instruções.',
          'task-execution',
          execution.id,
        );
    }
  }

  /**
   * Executa o agente via Agno e retorna a resposta
   */
  private async executeWithAgno(
    agent: AgentWithPayload,
    instructions: string,
    userId: string,
    executionId: string,
  ): Promise<StructuredStreamResponse> {
    this.logger.log(`🚀 TaskWorker - Executando agente via Agno`, {
      agentId: agent.id,
      agentName: agent.name,
    });

    try {
      // Preparar payload para o Agno (similar ao ChatService)
      const appSettings = agent.model?.provider?.settings as any;
      const base_url = appSettings?.base_url || null;

      const agnoPayload = {
        session_id: executionId, // Usar executionId como session_id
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
          taskId: agent.id, // Usar agent.id como taskId temporário
          executionId: executionId,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
        agent: {
          id: agent.id,
          slug: agent.slug,
          name: agent.name,
          instructions: agent.instructions,
          currentModelId: agent.modelId,
          workspaceId: agent.workspaceId,
          provider:
            agent.model?.provider?.slug === 'zai'
              ? 'zai'
              : agent.model?.provider?.slug || 'zai',
          model: agent.model?.slug || '',
          api_key: appSettings?.apiKey || '',
          base_url: base_url || null,
          ...(agent.vectorStoreId && {
            vectorStoreId: agent.vectorStoreId,
          }),
        },
      };

      // Fazer requisição para o Agno
      const agnoUrl = process.env.AGNO_BASE_URL || 'http://localhost:8080';

      this.logger.log(`📤 TaskWorker - Enviando para o Agno`, {
        sessionId: executionId,
        agentName: agent.name,
        agnoUrl: `${agnoUrl}/api/v1/webhook/web-chat`,
        payloadSize: JSON.stringify(agnoPayload).length,
        payload: agnoPayload,
      });

      try {
        const agnoResponse = await fetch(`${agnoUrl}/api/v1/webhook/web-chat`, {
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
          const errorText = await agnoResponse.text();
          this.logger.error(`❌ TaskWorker - Erro no Agno`, {
            status: agnoResponse.status,
            statusText: agnoResponse.statusText,
            errorText,
            payload: agnoPayload,
          });
          throw new Error(
            `Erro no Agno: ${agnoResponse.status} - ${errorText}`,
          );
        }
        if (!agnoResponse.ok) {
          const errorText = await agnoResponse.text();
          this.logger.error(`❌ TaskWorker - Erro no Agno`, {
            status: agnoResponse.status,
            statusText: agnoResponse.statusText,
            errorText,
            payload: agnoPayload,
          });
          throw new Error(
            `Erro no Agno: ${agnoResponse.status} - ${errorText}`,
          );
        }

        const agnoResult = await agnoResponse.json();
        const agentResponse =
          agnoResult.content?.payload?.text ||
          'Erro ao processar resposta do agente';

        this.logger.log(`✅ TaskWorker - Agente executado com sucesso`, {
          agentId: agent.id,
          responseLength: agentResponse.length,
        });

        return agentResponse;
      } catch (fetchError) {
        this.logger.error(`❌ TaskWorker - Erro na requisição para o Agno`, {
          error: fetchError.message,
          agnoUrl,
          payload: agnoPayload,
        });
        throw fetchError;
      }
    } catch (error) {
      this.logger.error(
        `❌ TaskWorker - Erro ao executar agente via Agno:`,
        error,
      );
      
      // Detectar se é timeout de streaming
      if (error.message && error.message.includes('Stream timeout')) {
        this.logger.error(`❌ Stream timeout detectado na execução via Agno:`, error.message);
        throw new Error(`Streaming timeout: ${error.message}`);
      }
      
      throw error;
    }
  }

  /**
   * Executa o agente via VoltAgent e retorna a resposta
   */
  private async executeWithAgentVolt(
    agent: AgentWithPayload,
    instructions: string,
    userId: string,
    executionId: string,
  ): Promise<StructuredStreamResponse> {
    try {
      this.logger.log(
        `🚀 TaskWorker - Executando agente via VoltAgent ${agent.slug}`,
      );

      // Verificar se o agente já foi inicializado no AgentVolt
      const isInitialized = await this.agentVoltService.isAgentInitialized(
        agent.slug,
      );

      if (!isInitialized) {
        this.logger.log(
          `🔄 TaskWorker - Inicializando agente ${agent.slug} no AgentVolt...`,
        );
        const success = await this.agentVoltService.initializeAgent({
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

      // Executar com o AgentVolt (coletar stream completo)
      const stream = await this.agentVoltService.streamWithAgentVolt(
        agent.slug,
        instructions,
        userId,
        executionId,
        agent,
        {
          contextLimit: 10,
          temperature: 0.7,
          maxTokens: 1000,
        },
      );

      // Configurar timeout específico para tasks usando configuração
      const structuredResponse = await this.chatStreamingService.createStream({ 
        agentVoltStream: stream,
        isChatStreaming: false, // Tasks não precisam de streaming para UI
        inactivityTimeout: this.config.streamInactivityTimeout, // Usar configuração
      });


      return structuredResponse
      // Processar stream do AgentVolt e coletar resposta completa
      // const reader = (stream as unknown as ReadableStream).getReader();
      // const decoder = new TextDecoder();
      // let fullResponse = '';

      // try {
      //   while (true) {
      //     const { done, value } = await reader.read();

      //     if (done) break;

      //     const chunk = decoder.decode(value, { stream: true });
      //     const lines = chunk.split('\n');

      //     for (const line of lines) {
      //       if (line.startsWith('data: ')) {
      //         try {
      //           const data = JSON.parse(line.slice(6));

      //           if (
      //             (data.type === 'content' && data.content) ||
      //             (data.type === 'text' && data.text)
      //           ) {
      //             const content = data.content || data.text;
      //             fullResponse += content;
      //           }
      //         } catch {
      //           // Ignorar erros de parsing de chunks individuais
      //           continue;
      //         }
      //       }
      //     }
      //   }
      // } finally {
      //   reader.releaseLock();
      // }

      // return fullResponse || 'Resposta vazia do AgentVolt';
    } catch (error) {
      this.logger.error(`❌ TaskWorker - Erro no AgentVolt:`, error);
      
      // Detectar se é timeout de streaming
      if (error.message && error.message.includes('Stream timeout')) {
        this.logger.error(`❌ Stream timeout detectado na execução via VoltAgent:`, error.message);
        throw new Error(`Streaming timeout: ${error.message}`);
      }
      
      throw error;
    }
  }

  /**
   * Cria os dialogs necessários para uma execução de task
   */
  private async createTaskDialogs(
    thread: Thread,
    task: any,
    agent: any,
    execution: any,
    agentResponse?: StructuredStreamResponse,
  ): Promise<void> {
    this.logger.log(`💬 TaskWorker - Criando dialogs para thread ${thread.id}`);


    try {


      // 1. Criar dialog da TASK (instruções da tarefa)

      const taskDialog = await this.chatStreamingService.createDialog({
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

      this.logger.log(
        `✅ TaskWorker - Dialog da TASK criado: ${taskDialog.id}`,
      );

      // 2. Criar dialog da resposta do agente




      const agentDialog = await this.chatStreamingService.createDialog({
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
        content: Array.isArray(agentResponse?.parts) ? agentResponse.parts : [{
          type: 'text',
          text: 'Resposta Invalida do Agente',
        }],
        metadata: {
          taskId: task.id,
          executionId: execution.id,
          agentId: agent.id,
          timestamp: new Date().toISOString(),
          ...(!Array.isArray(agentResponse?.parts) && {
            response: agentResponse as any,
          })
        },
      });




      this.logger.log(
        `✅ TaskWorker - Dialog do AGENT criado: ${agentDialog.id}`,
      );
    } catch (error) {
      this.logger.error(`❌ TaskWorker - Erro ao criar dialogs:`, error);
      throw error;
    }
  }
}
