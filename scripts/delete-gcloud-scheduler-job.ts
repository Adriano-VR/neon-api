#!/usr/bin/env tsx

/**
 * 🗑️ Script para remover jobs do Google Cloud Scheduler
 * 
 * Uso:
 * npx tsx scripts/delete-gcloud-scheduler-job.ts --jobName=job-name
 * npx tsx scripts/delete-gcloud-scheduler-job.ts --taskId=task-id (remove todos os jobs da task)
 */

import { execSync } from 'child_process';
import { parseArgs } from 'util';

interface DeleteJobOptions {
  jobName?: string;
  taskId?: string;
  projectId?: string;
  location?: string;
  listOnly?: boolean;
}

function parseArguments(): DeleteJobOptions {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      jobName: { type: 'string', short: 'j' },
      taskId: { type: 'string', short: 't' },
      projectId: { type: 'string', short: 'p' },
      location: { type: 'string', short: 'l' },
      list: { type: 'boolean', short: 'l' },
    },
    allowPositionals: true,
  });

  if (!values.jobName && !values.taskId && !values.list) {
    console.error('❌ Argumentos obrigatórios: --jobName, --taskId ou --list');
    console.error('📋 Exemplos:');
    console.error('   npx tsx scripts/delete-gcloud-scheduler-job.ts --jobName=task-abc123-1234567890');
    console.error('   npx tsx scripts/delete-gcloud-scheduler-job.ts --taskId=abc123');
    console.error('   npx tsx scripts/delete-gcloud-scheduler-job.ts --list');
    process.exit(1);
  }

  return {
    jobName: values.jobName,
    taskId: values.taskId,
    projectId: values.projectId || 'supersquad-468119',
    location: values.location || 'us-central1',
    listOnly: values.list || false,
  };
}

function listGCloudSchedulerJobs(projectId: string, location: string): void {
  const command = [
    'gcloud',
    'scheduler',
    'jobs',
    'list',
    `--location=${location}`,
    `--project=${projectId}`,
    '--format=table(name,schedule,state)',
  ].join(' ');

  console.log('📋 Listando jobs do Google Cloud Scheduler...');
  console.log(`📋 Project ID: ${projectId}`);
  console.log(`📋 Location: ${location}`);
  console.log('');

  try {
    const output = execSync(command, { 
      encoding: 'utf8',
      stdio: 'pipe',
    });
    
    console.log('📋 Jobs encontrados:');
    console.log(output);
    
  } catch (error) {
    console.error('❌ Erro ao listar jobs:', error.message);
    process.exit(1);
  }
}

function deleteGCloudSchedulerJob(jobName: string, projectId: string, location: string): void {
  const command = [
    'gcloud',
    'scheduler',
    'jobs',
    'delete',
    jobName,
    `--location=${location}`,
    `--project=${projectId}`,
    '--quiet',
  ].join(' ');

  console.log(`🗑️ Removendo job: ${jobName}`);
  console.log(`📋 Project ID: ${projectId}`);
  console.log(`📋 Location: ${location}`);
  console.log('');
  console.log('🔧 Comando a ser executado:');
  console.log(command);
  console.log('');

  try {
    execSync(command, { 
      encoding: 'utf8',
      stdio: 'pipe',
    });
    
    console.log(`✅ Job ${jobName} removido com sucesso!`);
    
  } catch (error) {
    console.error(`❌ Erro ao remover job ${jobName}:`, error.message);
    process.exit(1);
  }
}

function deleteJobsByTaskId(taskId: string, projectId: string, location: string): void {
  console.log(`🔍 Buscando jobs para task ID: ${taskId}`);
  
  // Primeiro, listar todos os jobs para encontrar os que correspondem ao taskId
  const listCommand = [
    'gcloud',
    'scheduler',
    'jobs',
    'list',
    `--location=${location}`,
    `--project=${projectId}`,
    '--format=json',
  ].join(' ');

  try {
    const output = execSync(listCommand, { 
      encoding: 'utf8',
      stdio: 'pipe',
    });
    
    const jobs = JSON.parse(output);
    const taskJobs = jobs.filter((job: any) => 
      job.name.includes(`task-${taskId}-`) || 
      job.name.includes(taskId)
    );

    if (taskJobs.length === 0) {
      console.log(`ℹ️ Nenhum job encontrado para task ID: ${taskId}`);
      return;
    }

    console.log(`📋 Encontrados ${taskJobs.length} jobs para task ${taskId}:`);
    taskJobs.forEach((job: any) => {
      console.log(`   - ${job.name} (${job.state})`);
    });
    console.log('');

    // Remover cada job encontrado
    for (const job of taskJobs) {
      deleteGCloudSchedulerJob(job.name, projectId, location);
    }

    console.log(`✅ Todos os jobs da task ${taskId} foram removidos!`);
    
  } catch (error) {
    console.error('❌ Erro ao buscar jobs:', error.message);
    process.exit(1);
  }
}

function main(): void {
  console.log('🗑️ Google Cloud Scheduler Job Remover');
  console.log('=====================================');
  console.log('');

  const options = parseArguments();

  if (options.listOnly) {
    listGCloudSchedulerJobs(options.projectId!, options.location!);
    return;
  }

  if (options.jobName) {
    deleteGCloudSchedulerJob(options.jobName, options.projectId!, options.location!);
  } else if (options.taskId) {
    deleteJobsByTaskId(options.taskId, options.projectId!, options.location!);
  }
}

if (require.main === module) {
  main();
}
