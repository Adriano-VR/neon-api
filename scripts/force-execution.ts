import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function forceExecution(executionId: string) {
  try {
    console.log(`🚀 Forçando execução: ${executionId}`);

    // Buscar a execução
    const execution = await prisma.taskExecution.findUnique({
      where: { id: executionId },
      include: {
        taskQueue: {
          include: {
            task: {
              include: {
                agent: true,
                squad: true,
              },
            },
          },
        },
      },
    });

    if (!execution) {
      console.log('❌ Execução não encontrada');
      return;
    }

    console.log(`📋 Execução encontrada:`);
    console.log(`  - Status: ${execution.status}`);
    console.log(`  - Task: ${execution.taskQueue?.task?.name}`);
    console.log(`  - Agent: ${execution.taskQueue?.task?.agentId}`);
    console.log(`  - Squad: ${execution.taskQueue?.task?.squadId}`);

    if (execution.status !== 'ENQUEUED') {
      console.log('❌ Execução não está ENQUEUED');
      return;
    }

    // Atualizar para agendamento imediato
    if (execution.taskQueueId) {
      await prisma.taskQueue.update({
        where: { id: execution.taskQueueId },
        data: {
          scheduledAt: new Date(),
        },
      });
    }

    console.log('✅ Execução forçada para agora');

  } catch (error) {
    console.error('❌ Erro ao forçar execução:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Pegar o ID da execução dos argumentos
const executionId = process.argv[2];

if (!executionId) {
  console.log('❌ Forneça o ID da execução como argumento');
  console.log('Exemplo: npx ts-node scripts/force-execution.ts cmezvap3b0007fv7y6l2krex5');
  process.exit(1);
}

forceExecution(executionId);
