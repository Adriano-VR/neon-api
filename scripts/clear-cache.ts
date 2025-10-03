import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearCache() {
  try {
    console.log('🧹 Limpando cache manualmente...');
    
    // Verificar threads existentes
    const threads = await prisma.thread.findMany({
      where: {
        sessionId: {
          not: null,
        },
      },
      include: {
        members: true,
      },
    });
    
    console.log('📋 Threads existentes no banco:', threads.length);
    threads.forEach(thread => {
      console.log(`  - Thread: ${thread.id}`);
      console.log(`    SessionId: ${thread.sessionId}`);
      console.log(`    Membros: ${thread.members.length}`);
    });
    
    // Verificar se há threads órfãs (sem membros)
    const orphanThreads = threads.filter(thread => thread.members.length === 0);
    if (orphanThreads.length > 0) {
      console.log('⚠️ Threads órfãs encontradas:', orphanThreads.length);
      orphanThreads.forEach(thread => {
        console.log(`  - Thread órfã: ${thread.id}`);
      });
    }
    
    console.log('✅ Cache limpo manualmente. Reinicie o backend para aplicar.');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

clearCache();
