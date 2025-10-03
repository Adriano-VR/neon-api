import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GoogleCloudSchedulerService } from '../../services/google-cloud-scheduler.service';
import * as fs from 'fs';
import * as path from 'path';
// Usando implementação manual simples para cron

@Injectable()
export class TaskService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly googleCloudSchedulerService: GoogleCloudSchedulerService,
  ) {}

  /**
   * Gera instruções personalizadas para a task baseadas no template
   * @param taskName Nome da task
   * @param taskDescription Descrição da task
   * @param taskInstructions Instruções específicas da task (opcional)
   * @returns Instruções personalizadas
   */
  private generateTaskInstructions(
    taskName: string,
    taskDescription: string,
    taskInstructions?: string,
  ): string {
    console.log(
      '📝 TaskService - Gerando instruções personalizadas para:',
      taskName,
    );

    try {
      // Caminho para o template de instruções
      const templatePath = path.join(
        process.cwd(),
        'src',
        'api',
        'task',
        'instructions_template.md',
      );

      console.log('📁 TaskService - Caminho do template:', templatePath);

      // Ler o template
      const template = fs.readFileSync(templatePath, 'utf-8');
      console.log('✅ TaskService - Template lido com sucesso');

      // Personalizar o template com os dados da task
      const personalizedInstructions = template
        .replace(
          /\[Descreva em 1–2 frases o propósito principal da tarefa\.\]/g,
          taskDescription || `Executar a tarefa: ${taskName}`,
        )
        .replace(
          /\[Requisito 1\]/g,
          'Verificar se todos os dados necessários estão disponíveis',
        )
        .replace(
          /\[Requisito 2\]/g,
          'Confirmar que o agente/squad está ativo e configurado',
        )
        .replace(
          /\[Requisito 3\]/g,
          'Validar permissões e acesso aos recursos necessários',
        )
        .replace(
          /\[Primeiro passo claro e acionável\]/g,
          'Inicializar a execução da tarefa',
        )
        .replace(
          /\[Segundo passo\]/g,
          'Executar as instruções específicas da tarefa',
        )
        .replace(
          /\[Terceiro passo\]/g,
          'Processar e validar os resultados obtidos',
        )
        .replace(
          /\[Continue até o fim do fluxo\]/g,
          'Finalizar e reportar o status da execução',
        )
        .replace(
          /\[Critério 1 — o que garante que a tarefa está finalizada\]/g,
          'Todas as instruções foram executadas com sucesso',
        )
        .replace(/\[Critério 2\]/g, 'Resultados foram processados e validados')
        .replace(/\[Critério 3\]/g, 'Status final foi reportado corretamente')
        .replace(
          /\[Notas adicionais, links úteis, cuidados de segurança ou conformidade\]/g,
          'Seguir as políticas de segurança da plataforma. Em caso de erro, reportar detalhes para análise.',
        );

      // Se foram fornecidas instruções específicas, adicionar ao template
      if (taskInstructions) {
        const customInstructions = `

## Instruções Específicas
${taskInstructions}

---`;
        const finalInstructions = personalizedInstructions.replace(
          /## Observações/,
          customInstructions + '\n\n## Observações',
        );
        console.log('✅ TaskService - Instruções específicas adicionadas');
        return finalInstructions;
      }

      console.log(
        '✅ TaskService - Instruções personalizadas geradas com sucesso',
      );
      return personalizedInstructions;
    } catch (error) {
      console.error('❌ TaskService - Erro ao gerar instruções:', error);

      // Fallback: instruções básicas em caso de erro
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

  async findAll(query: any = {}) {
    try {
      console.log('🔍 TaskService - Buscando tasks com query:', query);

      const {
        where = {},
        include = {},
        orderBy = { createdAt: 'desc' },
        take,
        skip,
      } = query;

      // Converter take e skip para números se necessário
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

      const tasks = await this.prisma.task.findMany({
        where: {
          ...where,
          deletedAt: null,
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
          executions: {
            orderBy: {
              createdAt: 'desc',
            },
            // Removendo take para mostrar todas as execuções quando buscamos uma task específica
          },
          ...include,
        },
        orderBy,
        take: takeValue,
        skip: skipValue,
      });

      console.log(`✅ TaskService - Encontradas ${tasks.length} tasks`);

      // Remover duplicatas por nome (manter apenas a mais recente)
      const uniqueTasks = tasks.reduce(
        (acc, current) => {
          const existing = acc.find((task) => task.name === current.name);
          if (!existing) {
            acc.push(current);
          } else if (
            new Date(current.createdAt) > new Date(existing.createdAt)
          ) {
            // Substituir pela versão mais recente
            const index = acc.findIndex((task) => task.name === current.name);
            acc[index] = current;
          }
          return acc;
        },
        [] as typeof tasks,
      );

      console.log(
        `✅ TaskService - Após remoção de duplicatas: ${uniqueTasks.length} tasks`,
      );

      return uniqueTasks;
    } catch (error) {
      console.error('❌ TaskService - Erro ao buscar tasks:', error);
      throw error;
    }
  }

  async findOne(id: string, query: any = {}) {
    try {
      console.log('🔍 TaskService - Buscando task:', id);

      const { include = {} } = query;

      const task = await this.prisma.task.findFirst({
        where: {
          id,
          deletedAt: null,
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
          executions: {
            orderBy: {
              createdAt: 'desc',
            },
          },
          ...include,
        },
      });

      if (!task) {
        throw new NotFoundException(`Task com ID ${id} não encontrada`);
      }

      console.log('✅ TaskService - Task encontrada:', task.id);
      console.log('🔍 TaskService - Task frequency:', task.frequency);
      console.log(
        '🔍 TaskService - Task frequency type:',
        typeof task.frequency,
      );
      console.log(
        '🔍 TaskService - Task frequency stringified:',
        JSON.stringify(task.frequency),
      );

      // Garantir que frequency seja sempre um objeto válido
      if (task.frequency && typeof task.frequency === 'string') {
        try {
          const parsedFrequency = JSON.parse(task.frequency);
          console.log(
            '🔍 TaskService - Task frequency parsed:',
            parsedFrequency,
          );
          task.frequency = parsedFrequency;
        } catch (error) {
          console.error(
            '❌ TaskService - Erro ao fazer parse do frequency:',
            error,
          );
          task.frequency = null;
        }
      }

      // Log adicional para verificar se a frequência está correta
      console.log('🔍 TaskService - Frequency final:', {
        frequency: task.frequency,
        type: typeof task.frequency,
        stringified: JSON.stringify(task.frequency),
      });

      return task;
    } catch (error) {
      console.error('❌ TaskService - Erro ao buscar task:', error);
      throw error;
    }
  }

  async create(data: any) {
    try {
      console.log('🚀 TaskService - Criando nova task:', data);

      // Gerar instruções personalizadas baseadas no template
      const personalizedInstructions = this.generateTaskInstructions(
        data.name,
        data.description,
        data.instructions, // Instruções específicas fornecidas pelo usuário
      );

      const task = await this.prisma.task.create({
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

      // Se tem frequência E status é ACTIVE, agendar primeira execução
      if (
        data.frequency &&
        data.frequency.length > 0 &&
        data.status === 'ACTIVE'
      ) {
        await this.scheduleNextExecution(task);
      }

      console.log('✅ TaskService - Task criada com sucesso:', task.id);
      return task;
    } catch (error) {
      console.error('❌ TaskService - Erro ao criar task:', error);
      throw error;
    }
  }

  async update(id: string, data: any) {
    try {
      console.log('🔄 TaskService - Atualizando task:', id, data);

      // Buscar task atual para comparar mudanças
      const currentTask = await this.prisma.task.findUnique({
        where: {
          id,
          deletedAt: null, // Garantir que não foi deletada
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
        throw new NotFoundException(`Task com ID ${id} não encontrada`);
      }

      // Filtrar campos undefined para evitar erros
      const updateData: any = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.description !== undefined)
        updateData.description = data.description;
      if (data.instructions !== undefined)
        updateData.instructions = data.instructions;
      if (data.status !== undefined) updateData.status = data.status;
      if (data.agentId !== undefined) updateData.agentId = data.agentId;
      if (data.squadId !== undefined) updateData.squadId = data.squadId;
      if (data.threadType !== undefined)
        updateData.threadType = data.threadType;
      if (data.frequency !== undefined) {
        console.log('🔍 TaskService - Processando frequency:', data.frequency);
        console.log(
          '🔍 TaskService - Tipo do frequency:',
          typeof data.frequency,
        );
        console.log(
          '🔍 TaskService - Frequency stringificado:',
          JSON.stringify(data.frequency),
        );
        console.log(
          '🔍 TaskService - Frequency atual da task:',
          JSON.stringify(currentTask.frequency),
        );
        console.log(
          '🔍 TaskService - Frequency mudou?',
          JSON.stringify(currentTask.frequency) !==
            JSON.stringify(data.frequency),
        );
        updateData.frequency = data.frequency;
      }
      if (data.maxRetries !== undefined)
        updateData.maxRetries = data.maxRetries;
      if (data.retryDelay !== undefined)
        updateData.retryDelay = data.retryDelay;
      if (data.timeout !== undefined) updateData.timeout = data.timeout;

      console.log('🔄 TaskService - Dados filtrados para update:', updateData);
      console.log(
        '🔄 TaskService - Campos que serão atualizados:',
        Object.keys(updateData),
      );

      // Atualizar task
      let task;
      try {
        console.log('🔄 TaskService - Executando update no Prisma...');
        task = await this.prisma.task.update({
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
      } catch (prismaError) {
        console.error(
          '❌ TaskService - Erro do Prisma ao atualizar task:',
          prismaError,
        );
        console.error('❌ TaskService - Dados que causaram erro:', updateData);
        throw prismaError;
      }

      // Verificar se task foi ativada (DRAFT → ACTIVE)
      if (currentTask.status === 'DRAFT' && task.status === 'ACTIVE') {
        console.log(
          '🚀 TaskService - Task foi ativada, criando agendamentos...',
        );
        await this.activateTask(task);
      }

      // Verificar se task foi desativada (ACTIVE → DRAFT)
      if (currentTask.status === 'ACTIVE' && task.status === 'DRAFT') {
        console.log(
          '�� TaskService - Task foi desativada, removendo agendamentos...',
        );
        await this.deactivateTask(task);
      }

      // Sincronizar TaskQueues agendadas se necessário
      console.log('🔄 TaskService - Chamando syncScheduledExecutions...');
      await this.syncScheduledExecutions(currentTask, task);
      console.log('✅ TaskService - syncScheduledExecutions concluído');

      console.log('✅ TaskService - Task atualizada com sucesso:', task.id);

      return task;
    } catch (error) {
      console.error('❌ TaskService - Erro ao atualizar task:', error);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      console.log('🗑️ TaskService - Deletando task:', id);

      // Buscar TaskQueues agendadas antes de deletar
      const scheduledQueues = await this.prisma.taskQueue.findMany({
        where: { taskId: id },
        include: {
          executions: {
            where: {
              status: { in: ['ENQUEUED', 'PENDING'] },
            },
          },
        },
      });

      // Cancelar execuções ENQUEUED e deletar TaskQueues
      for (const queue of scheduledQueues) {
        // Cancelar execuções pendentes desta TaskQueue
        if (queue.executions.length > 0) {
          await this.prisma.taskExecution.updateMany({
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

        // Deletar a TaskQueue
        await this.prisma.taskQueue.delete({
          where: { id: queue.id },
        });
      }

      console.log(
        `🛑 TaskService - ${scheduledQueues.length} TaskQueues removidas e execuções canceladas`,
      );

      // Soft delete da task
      await this.prisma.task.update({
        where: { id },
        data: {
          deletedAt: new Date(),
          isActive: false,
        },
      });

      console.log('✅ TaskService - Task deletada com sucesso:', id);
      return { message: 'Task deletada com sucesso' };
    } catch (error) {
      console.error('❌ TaskService - Erro ao deletar task:', error);
      throw error;
    }
  }

  async execute(id: string) {
    try {
      console.log('▶️ TaskService - Executando task:', id);

      // Buscar task para obter configurações
      const task = await this.prisma.task.findUnique({
        where: { id, deletedAt: null },
      });

      if (!task) {
        throw new NotFoundException(`Task com ID ${id} não encontrada`);
      }

      // Criar TaskQueue para execução imediata
      const taskQueue = await this.prisma.taskQueue.create({
        data: {
          taskId: id,
          scheduledAt: new Date(), // Execução imediata
          priority: 100, // Alta prioridade para execução manual
          isRecurring: false, // Execução única
          maxRetries: task.maxRetries,
          timeout: task.timeout,
        },
      });

      // Criar TaskExecution associada com status ENQUEUED
      const execution = await this.prisma.taskExecution.create({
        data: {
          taskId: id,
          taskQueueId: taskQueue.id,
          status: 'ENQUEUED', // Aguardando processamento
          scheduledAt: taskQueue.scheduledAt, // Usar o scheduledAt da TaskQueue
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
    } catch (error) {
      console.error('❌ TaskService - Erro ao executar task:', error);
      throw error;
    }
  }

  // Método para ativar uma task (criar TaskQueue e TaskExecution)
  private async activateTask(task: any) {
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

      // Verificar se deve usar Google Cloud Scheduler
      if (this.googleCloudSchedulerService.isEnabled()) {
        console.log('☁️ TaskService - Usando Google Cloud Scheduler para agendamento');
        console.log('📊 Configurações do Google Cloud Scheduler:', {
          projectId: this.googleCloudSchedulerService.getConfig().gcloudProjectId,
          location: this.googleCloudSchedulerService.getConfig().gcloudLocation,
          queueName: this.googleCloudSchedulerService.getConfig().gcloudQueueName,
        });
        
        // Se tem frequência, criar job no Google Cloud Scheduler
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

            const result = await this.googleCloudSchedulerService.createScheduledTask(
              task.id,
              cronExpression,
              task.name,
            );
            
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
              
              // Salvar referência do job no banco
              console.log('💾 TaskService - Salvando referência do job no banco de dados');
              await this.prisma.task.update({
                where: { id: task.id },
                data: {
                  metadata: {
                    ...(task.metadata || {}),
                    gcloudJobName: result.jobName,
                    gcloudScheduled: true,
                    scheduledAt: new Date().toISOString(),
                    cronExpression,
                  },
                },
              });

              console.log('✅ TaskService - Referência do job salva no banco de dados');
              console.log('📊 Metadados atualizados:', {
                taskId: task.id,
                jobName: result.jobName,
                gcloudScheduled: true,
                scheduledAt: new Date().toISOString(),
              });
            } else {
              console.error(`❌ TaskService - Erro ao criar job no Google Cloud Scheduler: ${result.error}`);
              console.error('📊 Detalhes do erro:', {
                taskId: task.id,
                error: result.error,
                cronExpression,
                workspaceId: task.workspaceId,
              });
              throw new Error(`Erro ao criar job no Google Cloud Scheduler: ${result.error}`);
            }
          } else {
            console.log('⚠️ TaskService - Frequência não contém expressão cron válida');
            console.log('📊 Frequência inválida:', {
              frequency: task.frequency,
              taskId: task.id,
              taskName: task.name,
            });
          }
        } else {
          console.log('ℹ️ TaskService - Task sem frequência, não será agendada no Google Cloud Scheduler');
          console.log('📊 Task sem agendamento:', {
            taskId: task.id,
            taskName: task.name,
            frequency: task.frequency,
          });
        }
      } else {
        console.log('🔄 TaskService - Usando sistema interno de agendamento');
        console.log('📊 Configurações do sistema interno:', {
          enabled: this.googleCloudSchedulerService.getConfig().enabled,
          useGoogleCloudScheduler: this.googleCloudSchedulerService.getConfig().useGoogleCloudScheduler,
        });
        
        // Se tem frequência, agendar primeira execução
        if (task.frequency) {
          console.log('⏰ TaskService - Agendando primeira execução com sistema interno');
          await this.scheduleNextExecution(task);
          console.log('✅ TaskService - Task ativada com agendamento recorrente');
          console.log('📊 Agendamento interno:', {
            taskId: task.id,
            frequency: task.frequency,
            scheduledAt: new Date().toISOString(),
          });
        } else {
          console.log('🚀 TaskService - Criando execução única imediata');
          // Se não tem frequência, criar execução única imediata
          const taskQueue = await this.prisma.taskQueue.create({
            data: {
              taskId: task.id,
              scheduledAt: new Date(), // Execução imediata
              priority: this.calculatePriority(task),
              isRecurring: false, // Execução única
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

          // Criar TaskExecution associada
          const taskExecution = await this.prisma.taskExecution.create({
            data: {
              taskId: task.id,
              taskQueueId: taskQueue.id,
              status: 'ENQUEUED',
              scheduledAt: taskQueue.scheduledAt, // Usar o scheduledAt da TaskQueue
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

    } catch (error) {
      console.error('❌ TaskService - Erro ao ativar task:', {
        error: error.message,
        stack: error.stack,
        taskId: task.id,
        taskName: task.name,
        processingTime: `${Date.now() - startTime}ms`,
      });
      throw error;
    }
  }

  /**
   * Extrai expressão cron da configuração de frequência
   */
  private extractCronExpression(frequency: any): string | null {
    try {
      if (typeof frequency === 'object' && !Array.isArray(frequency)) {
        return frequency.cronExpression || null;
      } else if (Array.isArray(frequency) && frequency.length > 0) {
        return frequency[0] || null;
      }
      return null;
    } catch (error) {
      console.error('❌ TaskService - Erro ao extrair expressão cron:', error);
      return null;
    }
  }

  // Método para desativar uma task (remover TaskQueues e deletar apenas TaskExecutions na fila)
  private async deactivateTask(task: any) {
    try {
      console.log(
        '🛑 TaskService - Desativando task:',
        task.id,
        'threadType:',
        task.threadType,
      );

      // Verificar se deve remover job do Google Cloud Scheduler
      if (this.googleCloudSchedulerService.isEnabled()) {
        console.log('☁️ TaskService - Removendo job do Google Cloud Scheduler');
        
        const metadata = task.metadata as any;
        if (metadata?.gcloudJobName) {
          const result = await this.googleCloudSchedulerService.deleteScheduledTask(metadata.gcloudJobName);
          
          if (result.success) {
            console.log(`✅ TaskService - Job removido do Google Cloud Scheduler: ${metadata.gcloudJobName}`);
          } else {
            console.error(`❌ TaskService - Erro ao remover job do Google Cloud Scheduler: ${result.error}`);
          }
        }
      }

      // Buscar TaskQueues agendadas para remover
      const scheduledQueues = await this.prisma.taskQueue.findMany({
        where: { taskId: task.id },
      });

      console.log(
        `🔍 TaskService - Encontradas ${scheduledQueues.length} TaskQueues para task ${task.id}`,
      );

      // Buscar TaskExecutions existentes para esta task
      const existingExecutions = await this.prisma.taskExecution.findMany({
        where: { taskId: task.id },
        select: { id: true, status: true, taskQueueId: true },
      });

      console.log(
        `🔍 TaskService - Encontradas ${existingExecutions.length} TaskExecutions para task ${task.id}:`,
        existingExecutions.map((e) => ({
          id: e.id,
          status: e.status,
          taskQueueId: e.taskQueueId,
        })),
      );

      // Separar execuções por status
      const queuedExecutions = existingExecutions.filter(
        (e) => e.status === 'ENQUEUED',
      );
      const pendingExecutions = existingExecutions.filter(
        (e) => e.status === 'PENDING',
      );
      const runningExecutions = existingExecutions.filter(
        (e) => e.status === 'RUNNING',
      );
      const completedExecutions = existingExecutions.filter((e) =>
        ['COMPLETED', 'FAILED', 'CANCELLED', 'TIMEOUT'].includes(e.status),
      );

      console.log(
        `📊 TaskService - Execuções na fila: ${queuedExecutions.length}, Execuções pendentes: ${pendingExecutions.length}, Execuções rodando: ${runningExecutions.length}, Execuções finalizadas: ${completedExecutions.length}`,
      );

      if (scheduledQueues.length === 0 && queuedExecutions.length === 0) {
        console.log(
          '🔄 TaskService - Nenhuma TaskQueue ou TaskExecution na fila para remover',
        );
        return;
      }

      console.log(
        `🛑 TaskService - Removendo ${scheduledQueues.length} TaskQueues e ${queuedExecutions.length} TaskExecutions na fila (mantendo ${pendingExecutions.length} pendentes e ${runningExecutions.length} rodando)`,
      );

      // Deletar TaskQueues e suas execuções na fila (apenas ENQUEUED)
      for (const queue of scheduledQueues) {
        // Deletar apenas TaskExecutions na fila (ENQUEUED) associadas à TaskQueue
        await this.prisma.taskExecution.deleteMany({
          where: {
            taskQueueId: queue.id,
            status: 'ENQUEUED',
          },
        });

        // Deletar a TaskQueue
        await this.prisma.taskQueue.delete({
          where: { id: queue.id },
        });
      }

      // Deletar também TaskExecutions na fila que não estão associadas a TaskQueues
      // (caso de execuções manuais ou execuções órfãs) - apenas ENQUEUED
      await this.prisma.taskExecution.deleteMany({
        where: {
          taskId: task.id,
          status: 'ENQUEUED',
        },
      });

      console.log(
        `🛑 TaskService - ${scheduledQueues.length} TaskQueues e ${queuedExecutions.length} TaskExecutions na fila removidas (${pendingExecutions.length} pendentes e ${runningExecutions.length} rodando foram mantidas)`,
      );

      // Verificar se ainda restam TaskExecutions após a limpeza
      const remainingExecutions = await this.prisma.taskExecution.findMany({
        where: { taskId: task.id },
        select: { id: true, status: true },
      });

      console.log(
        `🔍 TaskService - TaskExecutions restantes após limpeza: ${remainingExecutions.length}`,
        remainingExecutions.map((e) => ({ id: e.id, status: e.status })),
      );

      console.log(
        '✅ TaskService - Task desativada com sucesso (mantendo execuções pendentes, rodando e finalizadas):',
        task.id,
      );
    } catch (error) {
      console.error('❌ TaskService - Erro ao desativar task:', error);
      throw error;
    }
  }

  // Métodos para sincronização de TaskQueues
  private async syncScheduledExecutions(oldTask: any, newTask: any) {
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

      console.log(
        '📊 Old frequency stringified:',
        JSON.stringify(oldTask.frequency),
      );
      console.log(
        '📊 New frequency stringified:',
        JSON.stringify(newTask.frequency),
      );
      console.log(
        '📊 Frequency comparison (===):',
        oldTask.frequency === newTask.frequency,
      );
      console.log(
        '📊 Frequency comparison (JSON):',
        JSON.stringify(oldTask.frequency) !== JSON.stringify(newTask.frequency),
      );

      // Verificar se houve mudanças que afetam TaskQueues agendadas
      const hasRelevantChanges =
        JSON.stringify(oldTask.frequency) !==
          JSON.stringify(newTask.frequency) ||
        oldTask.maxRetries !== newTask.maxRetries ||
        oldTask.retryDelay !== newTask.retryDelay ||
        oldTask.timeout !== newTask.timeout ||
        oldTask.agentId !== newTask.agentId ||
        oldTask.squadId !== newTask.squadId;

      console.log('📊 Has relevant changes:', hasRelevantChanges);
      console.log('📊 Changes breakdown:', {
        frequencyChanged:
          JSON.stringify(oldTask.frequency) !==
          JSON.stringify(newTask.frequency),
        maxRetriesChanged: oldTask.maxRetries !== newTask.maxRetries,
        retryDelayChanged: oldTask.retryDelay !== newTask.retryDelay,
        timeoutChanged: oldTask.timeout !== newTask.timeout,
        agentIdChanged: oldTask.agentId !== newTask.agentId,
        squadIdChanged: oldTask.squadId !== newTask.squadId,
      });

      if (!hasRelevantChanges) {
        console.log(
          '🔄 TaskService - Nenhuma mudança relevante para sincronizar TaskQueues',
        );
        return;
      }

      // Buscar TaskQueues agendadas
      const scheduledQueues = await this.prisma.taskQueue.findMany({
        where: {
          taskId: newTask.id,
        },
      });

      if (scheduledQueues.length === 0) {
        console.log(
          '🔄 TaskService - Nenhuma TaskQueue agendada para sincronizar',
        );
        return;
      }

      console.log(
        `🔄 TaskService - Sincronizando ${scheduledQueues.length} TaskQueues agendadas`,
      );

      // Atualizar TaskQueues agendadas com novos parâmetros
      for (const queue of scheduledQueues) {
        // Se a frequência mudou, recriar a TaskQueue
        if (
          JSON.stringify(oldTask.frequency) !==
          JSON.stringify(newTask.frequency)
        ) {
          console.log('🔄 TaskService - Frequência mudou, recriando TaskQueue');

          // Deletar apenas TaskExecutions com status ENQUEUED (manter as que já estão em execução)
          const deletedExecutions = await this.prisma.taskExecution.deleteMany({
            where: {
              taskQueueId: queue.id,
              status: 'ENQUEUED',
            },
          });

          console.log(
            `🔄 TaskService - Deletadas ${deletedExecutions.count} TaskExecutions ENQUEUED para recriar com nova frequência`,
          );

          await this.prisma.taskQueue.delete({
            where: { id: queue.id },
          });

          // Criar nova TaskQueue com nova frequência
          const newTaskQueue = await this.prisma.taskQueue.create({
            data: {
              taskId: newTask.id,
              scheduledAt: await this.calculateNextExecution(newTask),
              priority: this.calculatePriority(newTask),
              isRecurring: this.isRecurring(newTask),
              maxRetries: newTask.maxRetries,
              timeout: newTask.timeout,
              cronExpression: this.getCronExpression(newTask),
            },
          });

          // Criar nova TaskExecution
          await this.prisma.taskExecution.create({
            data: {
              taskId: newTask.id,
              taskQueueId: newTaskQueue.id,
              status: 'ENQUEUED',
              scheduledAt: newTaskQueue.scheduledAt,
              maxRetries: newTask.maxRetries,
              timeout: newTask.timeout,
            },
          });

          console.log(
            '✅ TaskService - Nova TaskQueue criada:',
            newTaskQueue.id,
          );
        } else {
          // Apenas atualizar parâmetros se frequência não mudou
          await this.prisma.taskQueue.update({
            where: { id: queue.id },
            data: {
              maxRetries: newTask.maxRetries,
              timeout: newTask.timeout,
            },
          });

          // Atualizar TODAS as TaskExecution associadas (independente do status)
          const updatedExecutions = await this.prisma.taskExecution.updateMany({
            where: {
              taskQueueId: queue.id,
            },
            data: {
              maxRetries: newTask.maxRetries,
              timeout: newTask.timeout,
            },
          });

          console.log(
            `🔄 TaskService - Atualizadas ${updatedExecutions.count} TaskExecutions para TaskQueue ${queue.id}`,
          );
        }
      }

      console.log('✅ TaskService - TaskQueues sincronizadas com sucesso');
    } catch (error) {
      console.error('❌ TaskService - Erro ao sincronizar TaskQueues:', error);
    }
  }

  // Métodos para agendamento
  async scheduleNextExecution(task: any) {
    try {
      // Verificar se há frequência configurada
      if (!task.frequency) {
        return;
      }

      // Verificar se é um objeto FrequencyConfig e se tem configuração válida
      if (
        typeof task.frequency === 'object' &&
        !Array.isArray(task.frequency)
      ) {
        const freq = task.frequency;
        // Se não tem cronExpression nem data/hora, não agendar
        if (!freq.cronExpression && (!freq.date || !freq.time)) {
          return;
        }
      } else if (Array.isArray(task.frequency) && task.frequency.length === 0) {
        // Se é array vazio, não agendar
        return;
      }

      // Calcular próxima execução
      const nextExecution = await this.calculateNextExecution(task);

      // Determinar se é recorrente
      const isRecurring = Array.isArray(task.frequency)
        ? task.frequency.length > 0
        : task.frequency.cronExpression !== undefined;

      // Criar TaskQueue para próxima execução
      const taskQueue = await this.prisma.taskQueue.create({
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

      // Criar TaskExecution associada com status ENQUEUED
      await this.prisma.taskExecution.create({
        data: {
          taskId: task.id,
          taskQueueId: taskQueue.id,
          status: 'ENQUEUED',
          scheduledAt: taskQueue.scheduledAt, // Usar o scheduledAt da TaskQueue
          maxRetries: task.maxRetries,
          timeout: task.timeout,
        },
      });

      // Atualizar task
      await this.prisma.task.update({
        where: { id: task.id },
        data: { nextExecutionAt: nextExecution },
      });

      console.log(
        `📅 TaskService - TaskQueue ${taskQueue.id} criada para task ${task.id} em ${nextExecution.toISOString()}`,
      );
    } catch (error) {
      console.error(`❌ TaskService - Erro ao agendar task ${task.id}:`, error);
    }
  }

  private async calculateNextExecution(task: any): Promise<Date> {
    // Verificar se frequency é um objeto (novo formato) ou array (formato antigo)
    let cronExpressions: string[] = [];

    if (task.frequency) {
      if (Array.isArray(task.frequency)) {
        // Formato antigo: array de strings
        cronExpressions = task.frequency;
      } else if (typeof task.frequency === 'object') {
        // Novo formato: objeto FrequencyConfig
        const freq = task.frequency;
        if (freq.cronExpression) {
          cronExpressions = [freq.cronExpression];
        } else if (freq.date && freq.time) {
          // Converter data/hora específica para execução única
          const scheduledDate = new Date(`${freq.date}T${freq.time}`);
          if (scheduledDate > new Date()) {
            return scheduledDate;
          }
        }
      }
    }

    if (cronExpressions.length === 0) {
      // Se não há frequência definida, agendar para 1 hora no futuro
      const nextExecution = new Date();
      nextExecution.setTime(nextExecution.getTime() + 60 * 60 * 1000);
      console.warn('⚠️ Nenhuma frequência válida, agendando para 1 hora');
      return nextExecution;
    }

    const nextExecutions = cronExpressions
      .map((freq) => {
        try {
          // Implementação simples para crons básicos
          return this.parseSimpleCron(freq);
        } catch {
          console.error(`❌ Cron inválido: ${freq}`);
          return null;
        }
      })
      .filter((date) => date !== null);

    if (nextExecutions.length === 0) {
      throw new Error('Nenhuma frequência válida encontrada');
    }

    return new Date(Math.min(...nextExecutions.map((d) => d.getTime())));
  }

  private parseSimpleCron(cronExpression: string): Date {
    // Implementação básica para alguns padrões comuns de cron
    const now = new Date();
    const nextExecution = new Date(now);

    // Exemplos básicos de cron
    switch (cronExpression) {
      case '0 8 * * *': // Diário às 8h
        nextExecution.setHours(8, 0, 0, 0);
        if (nextExecution <= now) {
          nextExecution.setDate(nextExecution.getDate() + 1);
        }
        break;
      case '0 */6 * * *': // A cada 6 horas
        const currentHour = now.getHours();
        const nextHour = Math.ceil((currentHour + 1) / 6) * 6;
        nextExecution.setHours(nextHour, 0, 0, 0);
        if (nextExecution <= now) {
          nextExecution.setHours(nextHour + 6, 0, 0, 0);
        }
        break;
      case '*/30 * * * *': // A cada 30 minutos
        const currentMinute = now.getMinutes();
        const nextMinute = Math.ceil((currentMinute + 1) / 30) * 30;
        if (nextMinute >= 60) {
          nextExecution.setHours(nextExecution.getHours() + 1, 0, 0, 0);
        } else {
          nextExecution.setMinutes(nextMinute, 0, 0);
        }
        break;
      default: {
        // Verificar se é um padrão */X * * * * (a cada X minutos)
        const minutePattern = /^\*\/\d+ \* \* \* \*$/;
        if (minutePattern.test(cronExpression)) {
          const interval = parseInt(cronExpression.split(' ')[0].substring(2));
          const currentMinute = now.getMinutes();
          const nextMinute =
            Math.ceil((currentMinute + 1) / interval) * interval;

          if (nextMinute >= 60) {
            // Se o próximo minuto for >= 60, incrementar a hora e ajustar o minuto
            const nextHour = now.getHours() + Math.floor(nextMinute / 60);
            const adjustedMinute = nextMinute % 60;

            nextExecution.setHours(nextHour, adjustedMinute, 0, 0);

            console.log(
              `📅 TaskService - Ajustando hora: ${now.getHours()}:${currentMinute} → ${nextHour}:${adjustedMinute}`,
            );
          } else {
            nextExecution.setMinutes(nextMinute, 0, 0);
          }

          console.log(
            `📅 TaskService - Agendando para a cada ${interval} minutos: ${nextExecution.toISOString()}`,
          );
        } else {
          // Para outros padrões, agendar para 1 hora no futuro
          nextExecution.setTime(now.getTime() + 60 * 60 * 1000);
          console.warn(
            `⚠️ Padrão cron não reconhecido: ${cronExpression}, agendando para 1 hora`,
          );
        }
        break;
      }
    }

    return nextExecution;
  }

  private calculatePriority(task: any): number {
    let priority = 0;

    if (task.agentId) priority += 10;
    if (task.squadId) priority += 20;

    // Calcular prioridade baseada na frequência
    if (task.frequency) {
      if (Array.isArray(task.frequency)) {
        // Formato antigo: array de strings
        priority += task.frequency.length * 5;
      } else if (typeof task.frequency === 'object') {
        // Novo formato: objeto FrequencyConfig
        const freq = task.frequency;
        if (freq.cronExpression || (freq.date && freq.time)) {
          priority += 5; // Prioridade base para tarefas agendadas
        }
        if (freq.repeat) {
          priority += 10; // Prioridade extra para tarefas recorrentes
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

  private isRecurring(task: any): boolean {
    if (!task.frequency) return false;

    if (Array.isArray(task.frequency)) {
      return task.frequency.length > 0;
    }

    if (typeof task.frequency === 'object') {
      const freq = task.frequency;
      return (
        freq.repeat === true ||
        freq.type === 'continuous' ||
        freq.type === 'cronJob'
      );
    }

    return false;
  }

  private getCronExpression(task: any): string | null {
    if (!task.frequency) return null;

    if (Array.isArray(task.frequency)) {
      return task.frequency[0] || null;
    }

    if (typeof task.frequency === 'object') {
      const freq = task.frequency;
      return freq.cronExpression || null;
    }

    return null;
  }

  // Métodos para worker
  async getNextTaskQueue() {
    try {
      const now = new Date();

      const taskQueue = await this.prisma.taskQueue.findFirst({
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
          executions: true, // Incluir todas as execuções para verificar RUNNING
        },
        orderBy: [{ priority: 'desc' }, { scheduledAt: 'asc' }],
      });

      return taskQueue;
    } catch (error) {
      console.error(
        '❌ TaskService - Erro ao buscar próxima TaskQueue:',
        error,
      );
      return null;
    }
  }

  async startExecution(executionId: string, workerId: string) {
    try {
      const execution = await this.prisma.taskExecution.update({
        where: { id: executionId },
        data: {
          status: 'RUNNING',
          startedAt: new Date(),
          workerId,
        },
      });

      // Atualizar task
      await this.prisma.task.update({
        where: { id: execution.taskId },
        data: {
          status: 'ACTIVE',
          lastExecutionAt: new Date(),
        },
      });

      return execution;
    } catch (error) {
      console.error('❌ TaskService - Erro ao iniciar execução:', error);
      throw error;
    }
  }

  async completeExecution(executionId: string, result: any, threadId?: string) {
    try {
      const execution = await this.prisma.taskExecution.findUnique({
        where: { id: executionId },
        include: {
          taskQueue: true,
          task: true,
        },
      });

      if (!execution) {
        throw new Error('Execução não encontrada');
      }

      // Completar a execução
      const updatedExecution = await this.prisma.taskExecution.update({
        where: { id: executionId },
        data: {
          status: 'COMPLETED',
          endedAt: new Date(),
          result: {
            threadId,
            threadType: execution.task.threadType,
            executionTime: execution.startedAt
              ? Date.now() - new Date(execution.startedAt).getTime()
              : 0,
            ...result,
          },
        },
      });

      // Atualizar task
      await this.prisma.task.update({
        where: { id: execution.taskId },
        data: { status: 'ACTIVE' },
      });

      // Se existe TaskQueue associada, processar ciclo de vida
      if (execution.taskQueue) {
        await this.processTaskQueueLifecycle(
          execution.taskQueue,
          execution.task,
        );
      }

      console.log('✅ TaskService - Execução completada:', executionId);
      return updatedExecution;
    } catch (error) {
      console.error('❌ TaskService - Erro ao completar execução:', error);
      throw error;
    }
  }

  // Processar ciclo de vida da TaskQueue após execução completada
  async processTaskQueueLifecycle(taskQueue: any, task: any) {
    try {
      console.log(
        '🔄 TaskService - Processando ciclo de vida da TaskQueue:',
        taskQueue.id,
      );

      // Deletar a TaskQueue atual (já foi executada)
      await this.prisma.taskQueue.delete({
        where: { id: taskQueue.id },
      });

      console.log(
        '🗑️ TaskService - TaskQueue executada removida:',
        taskQueue.id,
      );

      // Se é recorrente e task está ativa, criar próxima TaskQueue
      if (task.isActive && task.frequency && task.frequency.type === 'cronJob') {
        await this.scheduleNextExecution(task);
        console.log(
          '📅 TaskService - Próxima execução agendada para task recorrente',
        );
      }
    } catch (error) {
      console.error(
        '❌ TaskService - Erro no ciclo de vida da TaskQueue:',
        error,
      );
    }
  }

  async failExecution(executionId: string, error: string) {
    try {
      const execution = await this.prisma.taskExecution.findUnique({
        where: { id: executionId },
        include: { task: true },
      });

      if (!execution) {
        throw new Error('Execução não encontrada');
      }

      const retryCount = execution.retryCount;
      const maxRetries = execution.maxRetries;

      if (retryCount < maxRetries) {
        // Reagendar com retry criando nova TaskQueue
        const delay = Math.min(
          execution.task.retryDelay * Math.pow(2, retryCount),
          3600,
        );
        const retryAt = new Date(Date.now() + delay * 1000);

        // Marcar execução atual como falha temporária
        await this.prisma.taskExecution.update({
          where: { id: executionId },
          data: {
            status: 'FAILED',
            endedAt: new Date(),
            error: `Retry ${retryCount + 1}/${maxRetries}: ${error}`,
            retryCount: { increment: 1 },
          },
        });

        // Criar nova TaskQueue para retry
        const retryTaskQueue = await this.prisma.taskQueue.create({
          data: {
            taskId: execution.taskId,
            scheduledAt: retryAt,
            priority: 200, // Alta prioridade para retry
            isRecurring: false,
            maxRetries: execution.maxRetries,
            timeout: execution.timeout,
          },
        });

        // Criar nova TaskExecution para retry
        await this.prisma.taskExecution.create({
          data: {
            taskId: execution.taskId,
            taskQueueId: retryTaskQueue.id,
            status: 'ENQUEUED',
            scheduledAt: retryTaskQueue.scheduledAt, // Usar o scheduledAt da TaskQueue de retry
            retryCount: retryCount + 1,
            maxRetries: execution.maxRetries,
            timeout: execution.timeout,
          },
        });

        // Deletar TaskQueue atual após criar retry
        if (execution.taskQueueId) {
          await this.prisma.taskQueue.delete({
            where: { id: execution.taskQueueId },
          });
          console.log(
            `🗑️ TaskService - TaskQueue atual removida após falha (retry): ${execution.taskQueueId}`,
          );
        }

        console.log(
          `🔄 TaskService - Retry ${retryCount + 1}/${maxRetries} agendado para ${delay}s - TaskQueue: ${retryTaskQueue.id}`,
        );
      } else {
        // Falha definitiva
        await this.prisma.taskExecution.update({
          where: { id: executionId },
          data: {
            status: 'FAILED',
            endedAt: new Date(),
            error,
          },
        });

        // Se existe TaskQueue associada, processar ciclo de vida mesmo em caso de falha
        if (execution.taskQueueId) {
          const taskQueue = await this.prisma.taskQueue.findUnique({
            where: { id: execution.taskQueueId },
          });

          if (taskQueue) {
            await this.processTaskQueueLifecycle(taskQueue, execution.task);
          }
        }

        // Atualizar status da task apenas se não for recorrente
        if (
          !execution.task.frequency ||
          (Array.isArray(execution.task.frequency) &&
            execution.task.frequency.length === 0)
        ) {
          await this.prisma.task.update({
            where: { id: execution.taskId },
            data: { status: 'FAILED' },
          });
        }

        console.log(
          `💀 TaskService - Execução ${executionId} falhou definitivamente após ${maxRetries} tentativas`,
        );
      }
    } catch (error) {
      console.error(
        '❌ TaskService - Erro ao processar falha da execução:',
        error,
      );
      throw error;
    }
  }

  // Métodos para monitoramento
  async getQueueStatus() {
    try {
      // Stats das TaskQueues (próximas execuções)
      const queueStats = await this.prisma.taskQueue.groupBy({
        by: ['isRecurring'],
        _count: {
          id: true,
        },
      });

      // Stats das TaskExecutions (execuções em andamento)
      const executionStats = await this.prisma.taskExecution.groupBy({
        by: ['status'],
        where: {
          status: { in: ['ENQUEUED', 'RUNNING'] },
        },
        _count: {
          id: true,
        },
      });

      // Próximas execuções da fila
      const nextQueues = await this.prisma.taskQueue.findMany({
        take: 5,
        orderBy: { scheduledAt: 'asc' },
        include: {
          task: {
            select: { name: true, status: true },
          },
        },
      });

      // Execuções atualmente em andamento
      const runningExecutions = await this.prisma.taskExecution.findMany({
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
    } catch (error) {
      console.error('❌ TaskService - Erro ao buscar status da fila:', error);
      throw error;
    }
  }

  async reactivateTask(taskId: string) {
    try {
      console.log(`🔄 TaskService - Reativando task ${taskId}`);

      // Buscar task
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        include: {
          agent: true,
          squad: true,
        },
      });

      if (!task) {
        throw new NotFoundException(`Task com ID ${taskId} não encontrada`);
      }

      // Verificar se já existe uma TaskQueue ativa
      const existingQueue = await this.prisma.taskQueue.findFirst({
        where: { taskId },
        include: {
          executions: {
            where: { status: 'ENQUEUED' },
          },
        },
      });

      if (existingQueue && existingQueue.executions.length > 0) {
        console.log(
          `⚠️ TaskService - Task ${taskId} já possui execução ENQUEUED`,
        );
        return {
          message: 'Task já possui execução agendada',
          taskQueueId: existingQueue.id,
        };
      }

      // Se é uma task recorrente, agendar próxima execução
      if (task.frequency && task.isActive) {
        await this.scheduleNextExecution(task);
        console.log(`✅ TaskService - Task ${taskId} reativada com sucesso`);
        return {
          message: 'Task reativada com sucesso',
          taskId,
        };
      } else {
        // Se não é recorrente, criar execução imediata
        const result = await this.execute(taskId);
        console.log(`✅ TaskService - Task ${taskId} executada imediatamente`);
        return {
          ...result,
          message: 'Task executada imediatamente',
        };
      }
    } catch (error) {
      console.error(`❌ TaskService - Erro ao reativar task ${taskId}:`, error);
      throw error;
    }
  }

  async scheduleTask(taskId: string, scheduledAt: Date, priority: number = 0) {
    try {
      console.log(
        `📅 TaskService - Agendando task ${taskId} para ${scheduledAt.toISOString()}`,
      );

      // Buscar task para obter configurações
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
      });

      if (!task) {
        throw new NotFoundException(`Task com ID ${taskId} não encontrada`);
      }

      // Criar TaskQueue
      const taskQueue = await this.prisma.taskQueue.create({
        data: {
          taskId,
          scheduledAt,
          priority,
          isRecurring: false, // Agendamento manual é único
          maxRetries: task.maxRetries,
          timeout: task.timeout,
        },
      });

      // Criar TaskExecution associada
      const execution = await this.prisma.taskExecution.create({
        data: {
          taskId,
          taskQueueId: taskQueue.id,
          status: 'ENQUEUED',
          scheduledAt: taskQueue.scheduledAt, // Usar o scheduledAt da TaskQueue
          maxRetries: task.maxRetries,
          timeout: task.timeout,
        },
      });

      console.log(
        `✅ TaskService - TaskQueue ${taskQueue.id} e Execução ${execution.id} criadas`,
      );

      return {
        taskQueue,
        execution,
      };
    } catch (error) {
      console.error(`❌ TaskService - Erro ao agendar task ${taskId}:`, error);
      throw error;
    }
  }
}
