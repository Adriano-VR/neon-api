#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateTaskSchema() {
  console.log('🔧 Atualizando schema das tasks...');

  try {
    // Atualizar tasks existentes com valores padrão para novos campos
    const updatedTasks = await prisma.task.updateMany({
      where: {
        // Apenas tasks que não têm os novos campos definidos
        OR: [
          { maxRetries: null },
          { retryDelay: null },
          { timeout: null },
          { isActive: null },
          { nextExecutionAt: null },
          { lastExecutionAt: null }
        ]
      },
      data: {
        maxRetries: 3,
        retryDelay: 300,
        timeout: 3600,
        isActive: true,
      }
    });

    console.log(`✅ ${updatedTasks.count} tasks atualizadas com valores padrão`);

    // Atualizar execuções existentes com valores padrão
    const updatedExecutions = await prisma.taskExecution.updateMany({
      where: {
        // Apenas execuções que não têm os novos campos definidos
        OR: [
          { scheduledAt: null },
          { priority: null },
          { retryCount: null },
          { maxRetries: null },
          { timeout: null }
        ]
      },
      data: {
        scheduledAt: new Date(),
        priority: 0,
        retryCount: 0,
        maxRetries: 3,
        timeout: 3600,
      }
    });

    console.log(`✅ ${updatedExecutions.count} execuções atualizadas com valores padrão`);

    // Verificar se há execuções com status RUNNING que precisam ser ajustadas
    const runningExecutions = await prisma.taskExecution.findMany({
      where: {
        status: 'RUNNING',
        startedAt: null
      }
    });

    if (runningExecutions.length > 0) {
      console.log(`⚠️ Encontradas ${runningExecutions.length} execuções RUNNING sem startedAt`);
      
      // Ajustar execuções RUNNING
      await prisma.taskExecution.updateMany({
        where: {
          status: 'RUNNING',
          startedAt: null
        },
        data: {
          startedAt: new Date(),
          status: 'COMPLETED', // Assumir que já foram completadas
          endedAt: new Date()
        }
      });

      console.log('✅ Execuções RUNNING ajustadas');
    }

    console.log('🎉 Schema das tasks atualizado com sucesso!');

  } catch (error) {
    console.error('❌ Erro ao atualizar schema:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  updateTaskSchema()
    .then(() => {
      console.log('✅ Script concluído com sucesso');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro no script:', error);
      process.exit(1);
    });
}

export { updateTaskSchema };
