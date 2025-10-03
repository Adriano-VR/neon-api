import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkTaskQueue() {
  try {
    console.log('🔍 Verificando TaskQueues...');

    const now = new Date();
    console.log('⏰ Data atual:', now);

    // Verificar todas as TaskQueues
    const allTaskQueues = await prisma.taskQueue.findMany({
      include: {
        task: {
          include: {
            agent: true,
          },
        },
        executions: {
          where: {
            status: 'ENQUEUED',
          },
        },
      },
      orderBy: [{ priority: 'desc' }, { scheduledAt: 'asc' }],
    });

    console.log(`📋 Total de TaskQueues: ${allTaskQueues.length}`);

    for (const taskQueue of allTaskQueues) {
      console.log(`\n📋 TaskQueue ${taskQueue.id}:`);
      console.log(`  - Task: ${taskQueue.task.name} (${taskQueue.task.id})`);
      console.log(`  - Agente: ${taskQueue.task.agent?.name || 'N/A'}`);
      console.log(`  - ScheduledAt: ${taskQueue.scheduledAt}`);
      console.log(`  - Priority: ${taskQueue.priority}`);
      console.log(`  - Execuções ENQUEUED: ${taskQueue.executions.length}`);
      console.log(`  - Deve executar: ${taskQueue.scheduledAt <= now ? 'SIM' : 'NÃO'}`);
    }

    // Verificar TaskQueues que devem executar
    const pendingTaskQueues = await prisma.taskQueue.findMany({
      where: {
        scheduledAt: { lte: now },
      },
      include: {
        task: {
          include: {
            agent: true,
          },
        },
        executions: {
          where: {
            status: 'ENQUEUED',
          },
        },
      },
      orderBy: [{ priority: 'desc' }, { scheduledAt: 'asc' }],
    });

    console.log(`\n🚀 TaskQueues pendentes: ${pendingTaskQueues.length}`);

    for (const taskQueue of pendingTaskQueues) {
      console.log(`\n🚀 TaskQueue pendente ${taskQueue.id}:`);
      console.log(`  - Task: ${taskQueue.task.name} (${taskQueue.task.id})`);
      console.log(`  - Agente: ${taskQueue.task.agent?.name || 'N/A'}`);
      console.log(`  - ScheduledAt: ${taskQueue.scheduledAt}`);
      console.log(`  - Priority: ${taskQueue.priority}`);
      console.log(`  - Execuções ENQUEUED: ${taskQueue.executions.length}`);
    }

    // Verificar execuções ENQUEUED
    const enqueuedExecutions = await prisma.taskExecution.findMany({
      where: {
        status: 'ENQUEUED',
      },
      include: {
        task: {
          include: {
            agent: true,
          },
        },
        taskQueue: true,
      },
    });

    console.log(`\n⏳ Execuções ENQUEUED: ${enqueuedExecutions.length}`);

    for (const execution of enqueuedExecutions) {
      console.log(`\n⏳ Execução ${execution.id}:`);
      console.log(`  - Task: ${execution.task.name} (${execution.task.id})`);
      console.log(`  - Agente: ${execution.task.agent?.name || 'N/A'}`);
      console.log(`  - Status: ${execution.status}`);
      console.log(`  - StartedAt: ${execution.startedAt}`);
      console.log(`  - TaskQueue: ${execution.taskQueue?.id || 'N/A'}`);
    }

  } catch (error) {
    console.error('❌ Erro ao verificar TaskQueues:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTaskQueue();

