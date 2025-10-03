import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkTaskDetails() {
  console.log('🔍 Verificando detalhes da task...');

  try {
    const taskId = 'cmezs5izc0001fvz61308swse';
    
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        agent: true,
        squad: true,
        workspace: true,
        executions: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!task) {
      console.log('❌ Task não encontrada');
      return;
    }

    console.log('📋 Detalhes da Task:');
    console.log(`ID: ${task.id}`);
    console.log(`Nome: ${task.name}`);
    console.log(`AgentId: ${task.agentId}`);
    console.log(`SquadId: ${task.squadId}`);
    console.log(`ThreadType: ${task.threadType}`);
    console.log(`Status: ${task.status}`);
    console.log(`Cron: ${task.cronExpression}`);
    
    console.log('\n🤖 Agente:');
    if (task.agent) {
      console.log(`- ID: ${task.agent.id}`);
      console.log(`- Nome: ${task.agent.name}`);
      console.log(`- Slug: ${task.agent.slug}`);
    } else {
      console.log('- Nenhum agente associado');
    }

    console.log('\n👥 Squad:');
    if (task.squad) {
      console.log(`- ID: ${task.squad.id}`);
      console.log(`- Nome: ${task.squad.name}`);
    } else {
      console.log('- Nenhum squad associado');
    }

    console.log('\n📊 Execuções:');
    task.executions.forEach((exec, index) => {
      console.log(`${index + 1}. ${exec.id} - ${exec.status} - ${exec.createdAt}`);
    });

    // Buscar threads relacionadas às execuções
    console.log('\n🧵 Threads das execuções:');
    for (const exec of task.executions) {
      const threads = await prisma.thread.findMany({
        where: { taskExecutionId: exec.id },
        orderBy: { createdAt: 'desc' },
      });
      
      if (threads.length > 0) {
        console.log(`\nExecução ${exec.id}:`);
        threads.forEach((thread, index) => {
          console.log(`  ${index + 1}. ${thread.id} - ${thread.type} - ${thread.title}`);
          console.log(`     Metadata: ${JSON.stringify(thread.metadata, null, 2)}`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTaskDetails();
