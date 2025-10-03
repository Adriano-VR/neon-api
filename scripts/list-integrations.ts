import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listCredentials() {
  try {
    console.log('🔍 Listando todas as integrações...');

    const credentials = await prisma.credential.findMany({
      include: {
        app: true,
        whatsappSessions: {
          where: {
            isActive: true,
          },
        },
      },
    });

    console.log(`📋 Total de integrações: ${credentials.length}`);

    credentials.forEach((credential, index) => {
      console.log(`\n${index + 1}. Integração:`);
      console.log(`   ID: ${credential.id}`);
      console.log(`   Nome: ${credential.name}`);
      console.log(`   Slug: ${credential.slug}`);
      console.log(`   Status: ${credential.status}`);
      console.log(`   Provider: ${credential.provider}`);
      console.log(`   Workspace ID: ${credential.workspaceId}`);
      console.log(`   App: ${credential.app?.name} (${credential.app?.slug})`);
      console.log(`   Sessões ativas: ${credential.whatsappSessions.length}`);

      credential.whatsappSessions.forEach(session => {
        console.log(`     - Sessão: ${session.sessionId} (${session.status}) - ${session.phoneNumber}`);
      });
    });

  } catch (error) {
    console.error('❌ Erro ao listar integrações:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listCredentials();
