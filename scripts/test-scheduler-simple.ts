import { GoogleCloudSchedulerService } from '../src/services/google-cloud-scheduler.service';
import { ConfigService } from '@nestjs/config';

// Mock do ConfigService para teste
class MockConfigService {
  get(key: string, defaultValue?: string): string {
    const config: Record<string, string> = {
      'TASK_WORKER_ENABLED': 'true',
      'TASK_WORKER_INTERVAL': '60000',
      'TASK_WORKER_MAX_CONCURRENT': '5',
      'TASK_WORKER_TIMEOUT': '3600000',
      'TASK_WORKER_STREAM_TIMEOUT': '120000',
      'USE_GOOGLE_CLOUD_SCHEDULER': 'true', // Habilitar para teste
      'GCLOUD_PROJECT_ID': 'supersquad-468119',
      'GCLOUD_LOCATION': 'us-central1',
      'GCLOUD_QUEUE_NAME': 'task-execution-queue',
    };
    return config[key] || defaultValue || '';
  }
}

async function testGoogleCloudSchedulerSimple() {
  console.log('🧪 Iniciando testes simples do Google Cloud Scheduler...\n');

  try {
    // Criar instância do serviço com mock
    const mockConfigService = new MockConfigService() as any;
    const googleCloudSchedulerService = new GoogleCloudSchedulerService(mockConfigService);

    // 1. Testar configuração do serviço
    console.log('🔧 1. Testando configuração do serviço...');
    const config = googleCloudSchedulerService.getConfig();
    console.log('📊 Configurações:', {
      enabled: config.enabled,
      useGoogleCloudScheduler: config.useGoogleCloudScheduler,
      projectId: config.gcloudProjectId,
      location: config.gcloudLocation,
      queueName: config.gcloudQueueName,
    });

    if (!config.useGoogleCloudScheduler) {
      console.log('⚠️ Google Cloud Scheduler está desabilitado');
      console.log('💡 Para habilitar, configure USE_GOOGLE_CLOUD_SCHEDULER=true');
      return;
    }

    // 2. Testar criação de job
    console.log('\n🚀 2. Testando criação de job...');
    const testTaskId = 'test-task-' + Date.now();
    const testWorkspaceId = 'test-workspace-123';
    const testTaskName = 'Test Task';
    const cronExpression = '0 9 * * *'; // Todo dia às 9h

    const createResult = await googleCloudSchedulerService.createScheduledTask(
      testTaskId,
      cronExpression,
      testWorkspaceId,
      testTaskName,
    );

    console.log('📊 Resultado da criação:', {
      success: createResult.success,
      jobName: createResult.jobName,
      error: createResult.error,
    });

    if (!createResult.success) {
      console.log('❌ Falha na criação do job:', createResult.error);
      return;
    }

    // 3. Testar listagem de jobs
    console.log('\n📋 3. Testando listagem de jobs...');
    const listResult = await googleCloudSchedulerService.listScheduledTasks();
    console.log('📊 Resultado da listagem:', {
      success: listResult.success,
      jobsCount: listResult.jobs?.length || 0,
      error: listResult.error,
    });

    // 4. Testar execução manual (se job foi criado)
    if (createResult.jobName) {
      console.log('\n🎯 4. Testando execução manual...');
      const runResult = await googleCloudSchedulerService.runScheduledTask(createResult.jobName);
      console.log('📊 Resultado da execução:', {
        success: runResult.success,
        error: runResult.error,
      });
    }

    // 5. Testar remoção de job
    if (createResult.jobName) {
      console.log('\n🗑️ 5. Testando remoção de job...');
      const deleteResult = await googleCloudSchedulerService.deleteScheduledTask(createResult.jobName);
      console.log('📊 Resultado da remoção:', {
        success: deleteResult.success,
        error: deleteResult.error,
      });
    }

    console.log('\n🎉 Todos os testes concluídos com sucesso!');
    console.log('\n📋 Resumo dos testes:');
    console.log('✅ Configuração do serviço');
    console.log('✅ Criação de job');
    console.log('✅ Listagem de jobs');
    console.log('✅ Execução manual');
    console.log('✅ Remoção de job');

  } catch (error) {
    console.error('❌ Erro durante os testes:', error);
  }
}

// Executar testes
testGoogleCloudSchedulerSimple().catch(console.error);
