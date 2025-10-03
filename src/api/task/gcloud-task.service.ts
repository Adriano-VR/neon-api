import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TaskWorkerService } from './task-worker.service';

interface GCloudTaskRequest {
  taskId: string;
  executionType: 'scheduled' | 'manual' | 'immediate';
}

@Injectable()
export class GCloudTaskService {
  private readonly logger = new Logger(GCloudTaskService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly taskWorkerService: TaskWorkerService,
  ) {}

  /**
   * 🎯 Executa uma task via Google Cloud Scheduler
   */
  async executeTask(body: GCloudTaskRequest) {
    const startTime = Date.now();
    
    try {
      this.logger.log('☁️ GCloudTaskService - Recebendo execução do Google Cloud Scheduler');
      this.logger.log('📋 Dados recebidos:', {
        ...body,
        timestamp: new Date().toISOString(),
        processingTime: `${Date.now() - startTime}ms`,
      });

      const { taskId, executionType } = body;

      // Validar dados obrigatórios
      if (!taskId) {
        this.logger.error('❌ Dados obrigatórios não fornecidos:', {
          taskId: !!taskId,
          executionType,
        });
        throw new BadRequestException('taskId é obrigatório');
      }

      this.logger.log('✅ Dados obrigatórios validados com sucesso');

      // Buscar task ativa
      this.logger.log('🔍 Buscando task ativa no banco de dados:', { taskId });
      const task = await this.prisma.task.findUnique({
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
        throw new BadRequestException(`Task ativa com ID ${taskId} não encontrada`);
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

      // Criar TaskExecution
      this.logger.log(`🆕 Criando TaskExecution para task ${taskId}`);
      this.logger.log('📊 Configurações da execução:', {
        taskId,
        executionType,
        immediate: true,
      });

      const taskExecution = await this.prisma.taskExecution.create({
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

      // Executar a task de forma assíncrona (sem await)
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

    } catch (error) {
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
  }

  /**
   * 🏥 Health check para Google Cloud Scheduler
   */
  async healthCheck() {
    try {
      this.logger.log('🏥 GCloudTaskService - Health check solicitado');

      // Verificar conexão com banco de dados
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        success: true,
        message: 'Serviço funcionando corretamente',
        timestamp: new Date().toISOString(),
        service: 'gcloud-task-executor',
      };
    } catch (error) {
      this.logger.error('❌ GCloudTaskService - Erro no health check:', error);
      
      return {
        success: false,
        message: 'Serviço com problemas',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }
}
