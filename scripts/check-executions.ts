import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkExecutions() {
  try {
    console.log('🔍 Verificando execuções no banco de dados...\n');

    // Verificar todas as execuções
    const allExecutions = await prisma.taskExecution.findMany({
      include: {
        taskQueue: {
          include: {
            task: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });

    console.log(`📊 Total de execuções encontradas: ${allExecutions.length}\n`);

    // Agrupar por status
    const statusCount = allExecutions.reduce((acc, exec) => {
      acc[exec.status] = (acc[exec.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log('📈 Status das execuções:');
    Object.entries(statusCount).forEach(([status, count]) => {
      console.log(`  ${status}: ${count}`);
    });

    console.log('\n🔍 Execuções ENQUEUED:');
    const enqueuedExecutions = allExecutions.filter(exec => exec.status === 'ENQUEUED');
    
    if (enqueuedExecutions.length === 0) {
      console.log('  ❌ Nenhuma execução ENQUEUED encontrada');
    } else {
      enqueuedExecutions.forEach(exec => {
        console.log(`  - ID: ${exec.id}`);
        console.log(`    Task: ${exec.taskQueue?.task?.name || 'N/A'}`);
        console.log(`    Criado em: ${exec.createdAt}`);
        console.log(`    Agendado para: ${exec.taskQueue?.scheduledAt}`);
        console.log('');
      });
    }

    // Verificar TaskQueues
    console.log('🔍 TaskQueues:');
    const taskQueues = await prisma.taskQueue.findMany({
      include: {
        task: true,
        executions: true,
      },
      orderBy: {
        scheduledAt: 'desc',
      },
      take: 5,
    });

    taskQueues.forEach(queue => {
      console.log(`  - ID: ${queue.id}`);
      console.log(`    Task: ${queue.task?.name || 'N/A'}`);
      console.log(`    Agendado para: ${queue.scheduledAt}`);
      console.log(`    Execuções: ${queue.executions.length}`);
      console.log(`    Status das execuções: ${queue.executions.map(e => e.status).join(', ')}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erro ao verificar execuções:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkExecutions();
