import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function deleteTestThread() {
  try {
    console.log('🗑️ Apagando thread de teste...');
    
    const threadId = '3b3df5a2-7bd4-45ae-9646-254f3ef7c88d';
    
    // Verificar se a thread existe
    const thread = await prisma.thread.findFirst({
      where: { id: threadId },
      include: {
        members: true,
        dialogs: true,
      },
    });
    
    if (!thread) {
      console.log('❌ Thread não encontrada');
      return;
    }
    
    console.log('📋 Thread encontrada:');
    console.log('  - ID:', thread.id);
    console.log('  - Membros:', thread.members.length);
    console.log('  - Dialogs:', thread.dialogs.length);
    
    // Apagar dialogs primeiro
    if (thread.dialogs.length > 0) {
      await prisma.dialog.deleteMany({
        where: { threadId: threadId },
      });
      console.log('🗑️ Dialogs apagados');
    }
    
    // Apagar thread members
    if (thread.members.length > 0) {
      await prisma.threadMember.deleteMany({
        where: { threadId: threadId },
      });
      console.log('🗑️ ThreadMembers apagados');
    }
    
    // Apagar thread
    await prisma.thread.delete({
      where: { id: threadId },
    });
    
    console.log('✅ Thread apagada com sucesso');
    
    // Verificar se foi apagada
    const deletedThread = await prisma.thread.findFirst({
      where: { id: threadId },
    });
    
    if (!deletedThread) {
      console.log('✅ Confirmação: Thread não existe mais');
    } else {
      console.log('❌ Erro: Thread ainda existe');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

deleteTestThread();
