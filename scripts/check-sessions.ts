import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSessions() {
  try {
    console.log('🔍 Verificando todas as sessões WhatsApp...\n');

    // Buscar todas as sessões
    const allSessions = await prisma.whatsappSession.findMany({
      include: {
        credential: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    console.log(`📊 Total de sessões: ${allSessions.length}\n`);

    allSessions.forEach((session, index) => {
      console.log(`--- Sessão ${index + 1} ---`);
      console.log(`ID: ${session.id}`);
      console.log(`Session ID: ${session.sessionId}`);
      console.log(`Nome: ${session.name}`);
      console.log(`Status: ${session.status}`);
      console.log(`Telefone: ${session.phoneNumber || 'N/A'}`);
      console.log(`Ativa: ${session.isActive}`);
      console.log(`Credential ID: ${session.credentialId}`);
      console.log(`Credential Nome: ${session.credential?.name || 'N/A'}`);
      console.log(`Criada em: ${session.createdAt}`);
      console.log(`Atualizada em: ${session.updatedAt}`);
      console.log('');
    });

    // Verificar integrações
    console.log('🔍 Verificando integrações...\n');

    const credentials = await prisma.credential.findMany({
      where: {
        provider: 'whatsapp',
      },
      include: {
        whatsappSessions: true,
      },
    });

    console.log(`📊 Total de integrações WhatsApp: ${credentials.length}\n`);

    credentials.forEach((credential, index) => {
      console.log(`--- Integração ${index + 1} ---`);
      console.log(`ID: ${credential.id}`);
      console.log(`Nome: ${credential.name}`);
      console.log(`Slug: ${credential.slug}`);
      console.log(`Status: ${credential.status}`);
      console.log(`Sessões: ${credential.whatsappSessions.length}`);

      credential.whatsappSessions.forEach(session => {
        console.log(`  - ${session.sessionId} (${session.status}) - ${session.name}`);
      });
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erro ao verificar sessões:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSessions();
