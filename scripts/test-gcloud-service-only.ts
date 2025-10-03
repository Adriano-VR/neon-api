import { ConfigService } from '@nestjs/config';
import { GoogleCloudSchedulerService } from '../src/services/google-cloud-scheduler.service';

async function testGCloudServiceOnly() {
  console.log('🧪 Testando GoogleCloudSchedulerService isoladamente...\n');

  try {
    // Mock do ConfigService
    const mockConfigService = {
      get: (key: string, defaultValue?: string) => {
        const config: Record<string, string> = {
          'TASK_WORKER_ENABLED': 'true',
          'USE_GOOGLE_CLOUD_SCHEDULER': 'true',
          'GCLOUD_PROJECT_ID': 'supersquad-468119',
          'GCLOUD_LOCATION': 'us-central1',
          'GCLOUD_QUEUE_NAME': 'task-execution-queue',
        };
        return config[key] || defaultValue;
      }
    } as any;

    const googleCloudSchedulerService = new GoogleCloudSchedulerService(mockConfigService);

    // 1. Testar configuração
    console.log('🔧 1. Verificando configuração...');
    const config = googleCloudSchedulerService.getConfig();
    console.log('📊 Configurações:', {
      enabled: config.enabled,
      useGoogleCloudScheduler: config.useGoogleCloudScheduler,
      projectId: config.gcloudProjectId,
      location: config.gcloudLocation,
    });

    if (!config.useGoogleCloudScheduler) {
      console.log('⚠️ Google Cloud Scheduler está desabilitado');
      console.log('💡 Para habilitar, configure USE_GOOGLE_CLOUD_SCHEDULER=true');
      return;
    }

    // 2. Testar listagem atual
    console.log('\n📋 2. Listando jobs existentes...');
    const listBefore = await googleCloudSchedulerService.listScheduledTasks();
    console.log('📊 Jobs existentes:', {
      success: listBefore.success,
      jobsCount: listBefore.jobs?.length || 0,
      error: listBefore.error,
    });

    // 3. Testar criação de job
    console.log('\n🚀 3. Criando job de teste...');
    const testTaskId = 'test-task-service-' + Date.now();
    const testWorkspaceId = 'test-workspace-service-123';
    const testTaskName = 'Test Task Service Only';
    const cronExpression = '0 11 * * *'; // Todo dia às 11h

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

    // 4. Testar listagem após criação
    console.log('\n📋 4. Listando jobs após criação...');
    const listAfter = await googleCloudSchedulerService.listScheduledTasks();
    console.log('📊 Jobs após criação:', {
      success: listAfter.success,
      jobsCount: listAfter.jobs?.length || 0,
      error: listAfter.error,
    });

    if (listAfter.jobs && listAfter.jobs.length > 0) {
      console.log('📊 Detalhes dos jobs encontrados:');
      listAfter.jobs.forEach((job, index) => {
        console.log(`  ${index + 1}. ${JSON.stringify(job, null, 2)}`);
      });
    }

    // 5. Testar remoção do job (se foi criado)
    if (createResult.jobName) {
      console.log('\n🗑️ 5. Removendo job de teste...');
      const deleteResult = await googleCloudSchedulerService.deleteScheduledTask(createResult.jobName);
      console.log('📊 Resultado da remoção:', {
        success: deleteResult.success,
        error: deleteResult.error,
      });

      // 6. Verificar listagem após remoção
      console.log('\n📋 6. Listando jobs após remoção...');
      const listAfterDelete = await googleCloudSchedulerService.listScheduledTasks();
      console.log('📊 Jobs após remoção:', {
        success: listAfterDelete.success,
        jobsCount: listAfterDelete.jobs?.length || 0,
        error: listAfterDelete.error,
      });
    }

    console.log('\n🎉 Teste do serviço isolado concluído!');

  } catch (error) {
    console.error('❌ Erro durante o teste:', {
      error: error.message,
      stack: error.stack,
    });
  }
}

// Executar teste
testGCloudServiceOnly().catch(console.error);
