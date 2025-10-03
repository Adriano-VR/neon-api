import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function processSingleThreadTest() {
  console.log('🧪 Testando lógica corrigida do ThreadType.SINGLE...');

  try {
    const taskId = 'cmezs5izc0001fvz61308swse';
    const executionId = 'cmf048qu80007fv99vyen13jz';
    
    // Buscar a task
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        agent: true,
      },
    });

    if (!task) {
      console.log('❌ Task não encontrada');
      return;
    }

    console.log(`📋 Task: ${task.name} (${task.id})`);
    console.log(`📋 AgentId: ${task.agentId}`);
    console.log(`📋 ThreadType: ${task.threadType}`);

    // Simular a lógica corrigida do ThreadType.SINGLE
    console.log('\n🔍 Verificando thread existente...');
    
    let singleThread = await prisma.thread.findFirst({
      where: {
        metadata: {
          path: ['taskId'],
          equals: task.id,
        },
        type: 'AGENT',
        isDeleted: false,
      },
      include: {
        members: true,
      },
    });

    if (!singleThread) {
      console.log('🆕 Criando nova thread SINGLE...');
      singleThread = await prisma.thread.create({
        data: {
          title: `Thread do Agente ${task.agentId}`,
          type: 'AGENT',
          status: 'active',
          taskExecutionId: executionId,
          metadata: {
            taskId: task.id,
            agentId: task.agentId,
            threadType: 'SINGLE',
            executionId: executionId,
            createdAt: new Date().toISOString(),
          },
          members: {
            create: {
              entity: 'AGENT',
              entityId: task.agentId,
              status: 'active',
              metadata: {
                agentId: task.agentId,
                threadType: 'SINGLE',
                taskId: task.id,
              },
            },
          },
        },
        include: {
          members: true,
        },
      });
      console.log(`✅ Nova thread criada: ${singleThread.id}`);
    } else {
      console.log(`🔄 Reutilizando thread existente: ${singleThread.id}`);
      
      // Atualizar o taskExecutionId para a execução atual
      await prisma.thread.update({
        where: { id: singleThread.id },
        data: {
          taskExecutionId: executionId,
          metadata: {
            ...(singleThread.metadata as any),
            lastExecutionId: executionId,
            lastExecutionAt: new Date().toISOString(),
          },
        },
      });
      console.log('✅ Thread atualizada com nova execução');
    }

    // Simular criação de dialog
    console.log('\n💬 Criando dialog de teste...');
    const dialog = await prisma.dialog.create({
      data: {
        threadId: singleThread.id,
        sender: {
          type: 'TASK',
          entity: 'TASK',
          identifier: task.id,
        },
        destination: {
          type: 'AGENT',
          entity: 'AGENT',
          identifier: task.agentId,
        },
        content: {
          payload: {
            text: 'Teste de mensagem via task corrigida',
          },
        },
        timestamp: new Date().toISOString(),
      },
    });
    console.log(`✅ Dialog criado: ${dialog.id}`);

    // Verificar resultado final
    console.log('\n📊 Resultado final:');
    const finalThreads = await prisma.thread.findMany({
      where: {
        metadata: {
          path: ['taskId'],
          equals: task.id,
        },
        type: 'AGENT',
        isDeleted: false,
      },
      include: {
        dialogs: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    console.log(`🧵 Threads ativas: ${finalThreads.length}`);
    finalThreads.forEach((thread, index) => {
      console.log(`${index + 1}. ${thread.id} - ${thread.type} - ${thread.title}`);
      console.log(`   Dialogs: ${thread.dialogs.length}`);
      console.log(`   Metadata: ${JSON.stringify(thread.metadata, null, 2)}`);
    });

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

processSingleThreadTest();
