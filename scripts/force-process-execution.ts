import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function forceProcessExecution() {
  console.log('🚀 Forçando processamento de execução ENQUEUED...');

  try {
    const executionId = 'cmf048qu80007fv99vyen13jz';
    
    // Buscar a execução
    const execution = await prisma.taskExecution.findUnique({
      where: { id: executionId },
      include: {
        task: {
          include: {
            agent: true,
            squad: true,
          },
        },
      },
    });

    if (!execution) {
      console.log('❌ Execução não encontrada');
      return;
    }

    console.log(`📋 Execução: ${execution.id} - ${execution.status}`);
    console.log(`📋 Task: ${execution.task.name} (${execution.task.id})`);
    console.log(`📋 AgentId: ${execution.task.agentId}`);
    console.log(`📋 SquadId: ${execution.task.squadId}`);
    console.log(`📋 ThreadType: ${execution.task.threadType}`);

    // Atualizar status para RUNNING
    await prisma.taskExecution.update({
      where: { id: executionId },
      data: { status: 'RUNNING' },
    });

    console.log('✅ Status atualizado para RUNNING');

    // Simular execução bem-sucedida
    await prisma.taskExecution.update({
      where: { id: executionId },
      data: { 
        status: 'COMPLETED',
        completedAt: new Date(),
        result: {
          message: 'Execução forçada via script',
          executionTime: 1000,
        },
      },
    });

    console.log('✅ Execução marcada como COMPLETED');

    // Verificar se foi criada uma nova thread
    const threads = await prisma.thread.findMany({
      where: { taskExecutionId: executionId },
      orderBy: { createdAt: 'desc' },
    });

    console.log(`\n🧵 Threads criadas: ${threads.length}`);
    threads.forEach((thread, index) => {
      console.log(`${index + 1}. ${thread.id} - ${thread.type} - ${thread.title}`);
      console.log(`   Metadata: ${JSON.stringify(thread.metadata, null, 2)}`);
    });

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

forceProcessExecution();
