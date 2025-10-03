import { CloudSchedulerClient } from '@google-cloud/scheduler';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TaskWorkerConfig } from '../config/task-worker.config';

@Injectable()
export class GoogleCloudSchedulerService {
  private readonly logger = new Logger(GoogleCloudSchedulerService.name);
  private readonly config: TaskWorkerConfig;
  private readonly schedulerClient: CloudSchedulerClient;

  constructor(private readonly configService: ConfigService) {
    this.config = {
      enabled: configService.get('TASK_WORKER_ENABLED', 'true') === 'true',
      interval: parseInt(configService.get('TASK_WORKER_INTERVAL', '60000')),
      maxConcurrent: parseInt(configService.get('TASK_WORKER_MAX_CONCURRENT', '5')),
      timeout: parseInt(configService.get('TASK_WORKER_TIMEOUT', '3600000')),
      streamInactivityTimeout: parseInt(configService.get('TASK_WORKER_STREAM_TIMEOUT', '120000')),
      useGoogleCloudScheduler: configService.get('USE_GOOGLE_CLOUD_SCHEDULER', 'false') === 'true',
      gcloudProjectId: configService.get('GCLOUD_PROJECT_ID', 'supersquad-468119'),
      gcloudLocation: configService.get('GCLOUD_LOCATION', 'us-central1'),
      gcloudQueueName: configService.get('GCLOUD_QUEUE_NAME', 'task-execution-queue'),
    };

    // Inicializar cliente do Google Cloud Scheduler
    // Verificar se temos JSON via variável de ambiente
    const credentialsJson = {
      type: "service_account",
      project_id: this.configService.get<string>('GCLOUD_PROJECT_ID'),
      private_key_id: this.configService.get<string>('GCLOUD_PRIVATE_KEY_ID'),
      private_key: this.configService.get<string>('GCLOUD_PRIVATE_KEY')?.split(String.raw`\n`).join('\n'),
      client_email: this.configService.get<string>('GCLOUD_CLIENTE_EMAIL'),
      client_id: this.configService.get<string>('GCLOUD_CLIENTE_ID'),
      auth_uri: "https://accounts.google.com/o/oauth2/auth",
      token_uri: "https://oauth2.googleapis.com/token",
      auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
      client_x509_cert_url: this.configService.get<string>('GCLOUD_CLIENT_X509_CERT_URL'),
      universe_domain: "googleapis.com"
    }

    let clientConfig: any = {
      projectId: this.config.gcloudProjectId,
    };

    if (credentialsJson) {
      // Usar JSON da variável de ambiente

      console.log('🔑 Credenciais Gcloud:', credentialsJson);
      try {
        clientConfig.credentials = credentialsJson;
        this.logger.log('🔑 Usando credenciais via GOOGLE_APPLICATION_CREDENTIALS_JSON');
      } catch (error) {
        this.logger.error('❌ Erro ao parsear GOOGLE_APPLICATION_CREDENTIALS_JSON:', error);
        throw new Error('GOOGLE_APPLICATION_CREDENTIALS_JSON inválido');
      }
    } else {
      // Usar Application Default Credentials (ADC) ou GOOGLE_APPLICATION_CREDENTIALS
      this.logger.log('🔑 Usando Application Default Credentials (ADC)');
    }

    this.schedulerClient = new CloudSchedulerClient(clientConfig);

    // Log de inicialização do serviço
    this.logger.log('🔧 GoogleCloudSchedulerService - Inicializando serviço');
    this.logger.log(`📊 Configurações:`, {
      enabled: this.config.enabled,
      useGoogleCloudScheduler: this.config.useGoogleCloudScheduler,
      projectId: this.config.gcloudProjectId,
      location: this.config.gcloudLocation,
      queueName: this.config.gcloudQueueName,
    });
  }

  /**
   * 🚀 Cria um job no Google Cloud Scheduler para uma task
   */
  async createScheduledTask(
    taskId: string,
    cronExpression: string,
    taskName: string,
  ): Promise<{ success: boolean; jobName?: string; error?: string }> {
    const startTime = Date.now();

    try {
      this.logger.log('🚀 GoogleCloudSchedulerService - Iniciando criação de job agendado');
      this.logger.log('📋 Parâmetros recebidos:', {
        taskId,
        cronExpression,
        taskName,
        timestamp: new Date().toISOString(),
      });

      if (!this.config.useGoogleCloudScheduler) {
        this.logger.warn('⚠️ Google Cloud Scheduler desabilitado, pulando criação de job');
        this.logger.log('🔧 Para habilitar, configure USE_GOOGLE_CLOUD_SCHEDULER=true');
        return { success: true };
      }

      // Validar parâmetros
      if (!taskId || !cronExpression || !taskName) {
        this.logger.error('❌ Parâmetros obrigatórios não fornecidos:', {
          taskId: !!taskId,
          cronExpression: !!cronExpression,
          taskName: !!taskName,
        });
        throw new Error('Parâmetros obrigatórios não fornecidos');
      }

      const jobName = `task-${taskId}-${Date.now()}`;
      const endpointUrl = `${process.env.BACKEND_URL || 'https://supersquad-backend.fly.dev'}/api/tasks/gcloud/execute`;

      this.logger.log('🔧 Configurando job:', {
        jobName,
        endpointUrl,
        cronExpression,
        timeZone: 'America/Sao_Paulo',
      });

      // Construir o path do job
      const parent = this.schedulerClient.locationPath(this.config.gcloudProjectId, this.config.gcloudLocation);

      // Obter a API_KEY para autenticação
      const apiKey = this.configService.get<string>('API_KEY');

      if (!apiKey) {
        this.logger.error('❌ API_KEY não configurada');
        throw new Error('API_KEY é obrigatória para autenticação das requisições do Google Cloud Scheduler');
      }

      // Configurar o job usando a biblioteca oficial
      const job = {
        name: `${parent}/jobs/${jobName}`,
        httpTarget: {
          uri: endpointUrl,
          httpMethod: 'POST' as const,
          headers: {
            'Content-Type': 'application/json',
            'X-API-KEY': apiKey, // Adicionar API_KEY no header para autenticação
          },
          body: Buffer.from(JSON.stringify({
            taskId,
            executionType: 'scheduled',
          })),
        },
        schedule: cronExpression,
        timeZone: 'America/Sao_Paulo',
        attemptDeadline: {
          seconds: 600, // 10 minutos
        },
        retryConfig: {
          maxRetryAttempts: 3,
          maxRetryDuration: {
            seconds: 1800, // 30 minutos
          },
        },
      };

      this.logger.log(`🚀 Criando job no Google Cloud Scheduler: ${jobName}`);
      this.logger.log('📊 Configurações do job:', {
        schedule: cronExpression,
        endpoint: endpointUrl,
        method: 'POST',
        location: this.config.gcloudLocation,
        project: this.config.gcloudProjectId,
        timeZone: 'America/Sao_Paulo',
        attemptDeadline: '600s',
        maxRetries: 3,
        maxRetryDuration: '1800s',
        hasApiKey: !!apiKey,
        apiKeyLength: apiKey ? apiKey.length : 0,
      });

      // Criar o job usando a biblioteca oficial
      this.logger.log(`🚀 Executando criação de job via biblioteca oficial: ${jobName}`);

      try {
        const [response] = await this.schedulerClient.createJob({
          parent,
          job,
        });

        this.logger.log(`✅ Job criado com sucesso: ${jobName}`);
        this.logger.log('📊 Detalhes do job criado:', {
          jobName,
          jobPath: response.name,
          taskId,
          taskName,
          cronExpression,
          endpointUrl,
          createdAt: new Date().toISOString(),
          processingTime: `${Date.now() - startTime}ms`,
        });

        return {
          success: true,
          jobName,
        };
      } catch (apiError) {
        this.logger.error(`❌ Erro ao criar job via API:`, {
          error: apiError.message,
          code: apiError.code,
          details: apiError.details,
          jobName,
          taskId,
        });
        throw new Error(`Falha ao criar job via API: ${apiError.message}`);
      }
    } catch (error) {
      this.logger.error(`❌ Erro ao criar job no Google Cloud Scheduler:`, {
        error: error.message,
        stack: error.stack,
        taskId,
        cronExpression,
        taskName,
        processingTime: `${Date.now() - startTime}ms`,
      });
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 🗑️ Remove um job do Google Cloud Scheduler
   */
  async deleteScheduledTask(jobName: string): Promise<{ success: boolean; error?: string }> {
    const startTime = Date.now();

    try {
      this.logger.log('🗑️ GoogleCloudSchedulerService - Iniciando remoção de job');
      this.logger.log('📋 Parâmetros recebidos:', {
        jobName,
        timestamp: new Date().toISOString(),
      });

      if (!this.config.useGoogleCloudScheduler) {
        this.logger.warn('⚠️ Google Cloud Scheduler desabilitado, pulando remoção de job');
        return { success: true };
      }

      if (!jobName) {
        this.logger.error('❌ Nome do job não fornecido');
        throw new Error('Nome do job é obrigatório');
      }

      // Construir o path completo do job
      const jobPath = this.schedulerClient.jobPath(
        this.config.gcloudProjectId,
        this.config.gcloudLocation,
        jobName
      );

      this.logger.log(`🗑️ Removendo job do Google Cloud Scheduler: ${jobName}`);
      this.logger.log('📊 Configurações da remoção:', {
        jobName,
        jobPath,
        location: this.config.gcloudLocation,
        project: this.config.gcloudProjectId,
      });

      // Remover o job usando a biblioteca oficial
      this.logger.log(`🚀 Executando remoção de job via biblioteca oficial: ${jobName}`);

      try {
        await this.schedulerClient.deleteJob({
          name: jobPath,
        });

        this.logger.log(`✅ Job removido com sucesso: ${jobName}`);
        this.logger.log('📊 Detalhes da remoção:', {
          jobName,
          jobPath,
          removedAt: new Date().toISOString(),
          processingTime: `${Date.now() - startTime}ms`,
        });

        return { success: true };
      } catch (apiError) {
        this.logger.error(`❌ Erro ao remover job via API:`, {
          error: apiError.message,
          code: apiError.code,
          details: apiError.details,
          jobName,
          jobPath,
        });
        throw new Error(`Falha ao remover job via API: ${apiError.message}`);
      }
    } catch (error) {
      this.logger.error(`❌ Erro ao remover job do Google Cloud Scheduler:`, {
        error: error.message,
        stack: error.stack,
        jobName,
        processingTime: `${Date.now() - startTime}ms`,
      });
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 📋 Lista jobs do Google Cloud Scheduler
   */
  async listScheduledTasks(): Promise<{ success: boolean; jobs?: any[]; error?: string }> {
    const startTime = Date.now();

    try {
      this.logger.log('📋 GoogleCloudSchedulerService - Iniciando listagem de jobs');
      this.logger.log('📊 Configurações da listagem:', {
        location: this.config.gcloudLocation,
        project: this.config.gcloudProjectId,
        timestamp: new Date().toISOString(),
      });

      if (!this.config.useGoogleCloudScheduler) {
        this.logger.warn('⚠️ Google Cloud Scheduler desabilitado');
        return { success: true, jobs: [] };
      }

      // Construir o path da localização
      const parent = this.schedulerClient.locationPath(this.config.gcloudProjectId, this.config.gcloudLocation);

      this.logger.log(`📋 Listando jobs do Google Cloud Scheduler`);
      this.logger.log('📊 Configurações da listagem:', {
        parent,
        location: this.config.gcloudLocation,
        project: this.config.gcloudProjectId,
      });

      // Listar jobs usando a biblioteca oficial
      this.logger.log(`🚀 Executando listagem de jobs via biblioteca oficial`);

      try {
        const [jobs] = await this.schedulerClient.listJobs({
          parent,
        });

        this.logger.log(`✅ Jobs listados com sucesso: ${jobs.length} encontrados`);
        this.logger.log('📊 Resultado da listagem:', {
          jobsFound: jobs.length,
          location: this.config.gcloudLocation,
          project: this.config.gcloudProjectId,
          processingTime: `${Date.now() - startTime}ms`,
        });

        // Formatar jobs para retorno
        const formattedJobs = jobs.map(job => ({
          name: job.name,
          schedule: job.schedule,
          timeZone: job.timeZone,
          state: job.state,
          httpTarget: job.httpTarget,
          lastAttemptTime: job.lastAttemptTime,
          scheduleTime: job.scheduleTime,
        }));

        return {
          success: true,
          jobs: formattedJobs,
        };
      } catch (apiError) {
        this.logger.error(`❌ Erro ao listar jobs via API:`, {
          error: apiError.message,
          code: apiError.code,
          details: apiError.details,
          location: this.config.gcloudLocation,
          project: this.config.gcloudProjectId,
        });
        throw new Error(`Falha ao listar jobs via API: ${apiError.message}`);
      }
    } catch (error) {
      this.logger.error(`❌ Erro ao listar jobs do Google Cloud Scheduler:`, {
        error: error.message,
        stack: error.stack,
        location: this.config.gcloudLocation,
        project: this.config.gcloudProjectId,
        processingTime: `${Date.now() - startTime}ms`,
      });
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 🎯 Executa um job manualmente
   */
  async runScheduledTask(jobName: string): Promise<{ success: boolean; error?: string }> {
    const startTime = Date.now();

    try {
      this.logger.log('🎯 GoogleCloudSchedulerService - Iniciando execução manual de job');
      this.logger.log('📋 Parâmetros recebidos:', {
        jobName,
        timestamp: new Date().toISOString(),
      });

      if (!this.config.useGoogleCloudScheduler) {
        this.logger.warn('⚠️ Google Cloud Scheduler desabilitado');
        return { success: true };
      }

      if (!jobName) {
        this.logger.error('❌ Nome do job não fornecido');
        throw new Error('Nome do job é obrigatório');
      }

      // Construir o path completo do job
      const jobPath = this.schedulerClient.jobPath(
        this.config.gcloudProjectId,
        this.config.gcloudLocation,
        jobName
      );

      this.logger.log(`🎯 Executando job manualmente: ${jobName}`);
      this.logger.log('📊 Configurações da execução:', {
        jobName,
        jobPath,
        location: this.config.gcloudLocation,
        project: this.config.gcloudProjectId,
        executionType: 'manual',
      });

      // Executar o job usando a biblioteca oficial
      this.logger.log(`🚀 Executando job via biblioteca oficial: ${jobName}`);

      try {
        await this.schedulerClient.runJob({
          name: jobPath,
        });

        this.logger.log(`✅ Job executado com sucesso: ${jobName}`);
        this.logger.log('📊 Detalhes da execução:', {
          jobName,
          jobPath,
          executedAt: new Date().toISOString(),
          executionType: 'manual',
          processingTime: `${Date.now() - startTime}ms`,
        });

        return { success: true };
      } catch (apiError) {
        this.logger.error(`❌ Erro ao executar job via API:`, {
          error: apiError.message,
          code: apiError.code,
          details: apiError.details,
          jobName,
          jobPath,
        });
        throw new Error(`Falha ao executar job via API: ${apiError.message}`);
      }
    } catch (error) {
      this.logger.error(`❌ Erro ao executar job:`, {
        error: error.message,
        stack: error.stack,
        jobName,
        processingTime: `${Date.now() - startTime}ms`,
      });
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 🔧 Verifica se o Google Cloud Scheduler está configurado
   */
  isEnabled(): boolean {
    const enabled = this.config.useGoogleCloudScheduler;
    this.logger.log(`🔧 Google Cloud Scheduler habilitado: ${enabled}`);
    return enabled;
  }

  /**
   * 📊 Retorna configurações do serviço
   */
  getConfig(): TaskWorkerConfig {
    this.logger.log('📊 Retornando configurações do Google Cloud Scheduler');
    return this.config;
  }
}
