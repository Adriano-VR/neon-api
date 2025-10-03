import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { GoogleCloudSchedulerService } from '../src/services/google-cloud-scheduler.service';
import { TaskService } from '../src/api/task/task.service';
import { PrismaService } from '../src/prisma/prisma.service';

async function testGoogleCloudScheduler() {
  console.log('🧪 Iniciando testes do Google Cloud Scheduler...\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const googleCloudSchedulerService = app.get(GoogleCloudSchedulerService);
  const taskService = app.get(TaskService);
  const prisma = app.get(PrismaService);

  try {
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

    // 6. Testar integração com TaskService
    console.log('\n🔗 6. Testando integração com TaskService...');
    
    // Criar uma task de teste
    const testTask = await prisma.task.create({
      data: {
        name: 'Test Task for Scheduler',
        description: 'Task criada para teste do Google Cloud Scheduler',
        status: 'ACTIVE',
        workspaceId: testWorkspaceId,
        frequency: { cronExpression: '0 10 * * *' }, // Todo dia às 10h
        maxRetries: 3,
        timeout: 3600000, // 1 hora
        instructions: 'Execute esta task de teste',
        metadata: {
          testTask: true,
          createdAt: new Date().toISOString(),
        },
      },
    });

    console.log('📊 Task de teste criada:', {
      taskId: testTask.id,
      name: testTask.name,
      status: testTask.status,
      frequency: testTask.frequency,
    });

    // Ativar a task (deve criar job no Google Cloud Scheduler)
    console.log('🚀 Ativando task...');
    await taskService.execute(testTask.id);

    // Verificar se a task foi atualizada com referência do job
    const updatedTask = await prisma.task.findUnique({
      where: { id: testTask.id },
    });

    console.log('📊 Task após ativação:', {
      taskId: updatedTask.id,
      metadata: updatedTask.metadata,
      gcloudScheduled: (updatedTask.metadata as any)?.gcloudScheduled,
      gcloudJobName: (updatedTask.metadata as any)?.gcloudJobName,
    });

    // Limpar task de teste
    await prisma.task.delete({
      where: { id: testTask.id },
    });

    console.log('✅ Task de teste removida');

    console.log('\n🎉 Todos os testes concluídos com sucesso!');

  } catch (error) {
    console.error('❌ Erro durante os testes:', error);
  } finally {
    await app.close();
  }
}

// Executar testes
testGoogleCloudScheduler().catch(console.error);
