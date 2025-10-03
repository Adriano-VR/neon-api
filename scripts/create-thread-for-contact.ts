import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createThreadForContact() {
  try {
    console.log('🔍 Criando thread para contato...');

    // Buscar um contato específico (Marco)
    const contact = await prisma.contact.findFirst({
      where: {
        name: 'Marco',
        phone: '554896839045',
      },
    });

    if (!contact) {
      console.log('❌ Contato não encontrado');
      return;
    }

    console.log('👤 Contato encontrado:', contact.name, contact.phone);

    // Buscar integração WhatsApp ativa
    const credential = await prisma.credential.findFirst({
      where: {
        provider: 'whatsapp',
        status: 'active',
      },
      include: {
        workspace: true,
      },
    });

    if (!credential) {
      console.log('❌ Integração WhatsApp ativa não encontrada');
      return;
    }

    console.log('🔗 Integração encontrada:', credential.id);

    // Buscar sessão ativa
    const session = await prisma.whatsappSession.findFirst({
      where: {
        credentialId: credential.id,
        status: 'CONNECTED',
      },
    });

    if (!session) {
      console.log('❌ Sessão ativa não encontrada');
      return;
    }

    console.log('📱 Sessão encontrada:', session.sessionId);

    // Criar thread
    const thread = await prisma.thread.create({
      data: {
        sessionId: session.sessionId,
        metadata: {
          contactId: contact.id,
          credentialId: credential.id,
        },
      },
    });

    console.log('✅ Thread criada:', thread.id);

    // Adicionar contato como membro
    const threadMember = await prisma.threadMember.create({
      data: {
        threadId: thread.id,
        entity: 'contact',
        entityId: contact.id,
      },
    });

    console.log('✅ ThreadMember criado:', threadMember.id);

    // Verificar se foi criado corretamente
    const createdThread = await prisma.thread.findFirst({
      where: { id: thread.id },
      include: {
        members: true,
        whatsappSession: true,
      },
    });

    console.log('📋 Thread criada com sucesso:');
    console.log('  - ID:', createdThread?.id);
    console.log('  - SessionId:', createdThread?.sessionId);
    console.log('  - Membros:', createdThread?.members.length);

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createThreadForContact();
