import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkThreads() {
  try {
    console.log('🔍 Verificando threads no banco de dados...\n');

    // Verificar todas as threads
    const allThreads = await prisma.thread.findMany({
      where: {
        taskExecutionId: {
          not: null,
        },
      },
      include: {
        taskExecution: {
          include: {
            taskQueue: {
              include: {
                task: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });

    console.log(`📊 Total de threads encontradas: ${allThreads.length}\n`);

    if (allThreads.length === 0) {
      console.log('❌ Nenhuma thread encontrada com taskExecutionId');
    } else {
      console.log('📋 Threads encontradas:');
      allThreads.forEach(thread => {
        console.log(`  - ID: ${thread.id}`);
        console.log(`    Título: ${thread.title}`);
        console.log(`    Tipo: ${thread.type}`);
        console.log(`    Status: ${thread.status}`);
        console.log(`    Execução: ${thread.taskExecutionId}`);
        console.log(`    Task: ${thread.taskExecution?.taskQueue?.task?.name || 'N/A'}`);
        console.log(`    Criado em: ${thread.createdAt}`);
        console.log(`    Metadata: ${JSON.stringify(thread.metadata)}`);
        console.log('');
      });
    }

    // Verificar execuções completadas
    console.log('🔍 Execuções completadas:');
    const completedExecutions = await prisma.taskExecution.findMany({
      where: {
        status: 'COMPLETED',
      },
      include: {
        taskQueue: {
          include: {
            task: true,
          },
        },
      },
      orderBy: {
        endedAt: 'desc',
      },
      take: 5,
    });

    completedExecutions.forEach(execution => {
      console.log(`  - ID: ${execution.id}`);
      console.log(`    Task: ${execution.taskQueue?.task?.name || 'N/A'}`);
      console.log(`    Finalizado em: ${execution.endedAt}`);
      console.log(`    Resultado: ${JSON.stringify(execution.result)}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erro ao verificar threads:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkThreads();
