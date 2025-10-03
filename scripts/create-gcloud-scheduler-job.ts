#!/usr/bin/env tsx

/**
 * 🚀 Script para criar jobs no Google Cloud Scheduler
 * 
 * Uso:
 * npx tsx scripts/create-gcloud-scheduler-job.ts --taskId=task-id --cron="0 */5 * * *" --workspaceId=workspace-id
 */

import { execSync } from 'child_process';
import { parseArgs } from 'util';

interface CreateJobOptions {
  taskId: string;
  cronExpression: string;
  workspaceId: string;
  taskName?: string;
  projectId?: string;
  location?: string;
}

function parseArguments(): CreateJobOptions {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      taskId: { type: 'string', short: 't' },
      cron: { type: 'string', short: 'c' },
      workspaceId: { type: 'string', short: 'w' },
      taskName: { type: 'string', short: 'n' },
      projectId: { type: 'string', short: 'p' },
      location: { type: 'string', short: 'l' },
    },
    allowPositionals: true,
  });

  if (!values.taskId || !values.cron || !values.workspaceId) {
    console.error('❌ Argumentos obrigatórios: --taskId, --cron, --workspaceId');
    console.error('📋 Exemplo: npx tsx scripts/create-gcloud-scheduler-job.ts --taskId=abc123 --cron="0 */5 * * *" --workspaceId=workspace-123');
    process.exit(1);
  }

  return {
    taskId: values.taskId,
    cronExpression: values.cron,
    workspaceId: values.workspaceId,
    taskName: values.taskName || `Task ${values.taskId}`,
    projectId: values.projectId || 'supersquad-468119',
    location: values.location || 'us-central1',
  };
}

function createGCloudSchedulerJob(options: CreateJobOptions): void {
  const { taskId, cronExpression, workspaceId, taskName, projectId, location } = options;
  
  const jobName = `task-${taskId}-${Date.now()}`;
  const endpointUrl = 'https://supersquad-backend.fly.dev/api/tasks/gcloud/execute';
  
  const command = [
    'gcloud',
    'scheduler',
    'jobs',
    'create',
    'http',
    jobName,
    `--schedule="${cronExpression}"`,
    `--uri=${endpointUrl}`,
    '--http-method=POST',
    `--location=${location}`,
    `--project=${projectId}`,
    '--headers="Content-Type=application/json"',
    `--message-body='{"taskId":"${taskId}","workspaceId":"${workspaceId}","executionType":"scheduled"}'`,
    '--time-zone="America/Sao_Paulo"',
    '--attempt-deadline=600s',
    '--max-retry-attempts=3',
    '--max-retry-duration=1800s',
  ].join(' ');

  console.log('🚀 Criando job no Google Cloud Scheduler...');
  console.log(`📋 Task ID: ${taskId}`);
  console.log(`📋 Task Name: ${taskName}`);
  console.log(`📋 Cron Expression: ${cronExpression}`);
  console.log(`📋 Workspace ID: ${workspaceId}`);
  console.log(`📋 Job Name: ${jobName}`);
  console.log(`📋 Project ID: ${projectId}`);
  console.log(`📋 Location: ${location}`);
  console.log(`📋 Endpoint: ${endpointUrl}`);
  console.log('');
  console.log('🔧 Comando a ser executado:');
  console.log(command);
  console.log('');

  try {
    // Executar o comando
    const output = execSync(command, { 
      encoding: 'utf8',
      stdio: 'pipe',
    });
    
    console.log('✅ Job criado com sucesso!');
    console.log('📤 Output:', output);
    console.log('');
    console.log('📋 Comandos úteis:');
    console.log(`   Listar jobs: gcloud scheduler jobs list --location=${location} --project=${projectId}`);
    console.log(`   Executar job: gcloud scheduler jobs run ${jobName} --location=${location} --project=${projectId}`);
    console.log(`   Pausar job: gcloud scheduler jobs pause ${jobName} --location=${location} --project=${projectId}`);
    console.log(`   Deletar job: gcloud scheduler jobs delete ${jobName} --location=${location} --project=${projectId}`);
    
  } catch (error) {
    console.error('❌ Erro ao criar job:', error.message);
    process.exit(1);
  }
}

function main(): void {
  console.log('🚀 Google Cloud Scheduler Job Creator');
  console.log('=====================================');
  console.log('');

  const options = parseArguments();
  createGCloudSchedulerJob(options);
}

if (require.main === module) {
  main();
}
