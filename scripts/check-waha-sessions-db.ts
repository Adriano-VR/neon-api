import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function checkWahaSessionsDB() {
  console.log('🔍 Verificando sessões WAHA no banco de dados...\n');

  try {
    // Buscar todas as sessões
    const sessions = await prisma.whatsappSession.findMany({
      include: {
        credential: {
          include: {
            app: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(`📊 Total de sessões encontradas: ${sessions.length}\n`);

    if (sessions.length > 0) {
      console.log('📋 Sessões encontradas:');
      sessions.forEach((session, index) => {
        console.log(`\n${index + 1}. Sessão ID: ${session.id}`);
        console.log(`   Session ID: ${session.sessionId}`);
        console.log(`   WAHA Session ID: ${session.wahaSessionId}`);
        console.log(`   Nome: ${session.name}`);
        console.log(`   Status: ${session.status}`);
        console.log(`   Ativa: ${session.isActive}`);
        console.log(`   Integration ID: ${session.credentialId}`);
        console.log(`   Criada em: ${session.createdAt}`);
        console.log(`   Atualizada em: ${session.updatedAt}`);

        if (session.credential) {
          console.log(`   App: ${session.credential.app?.name || 'N/A'}`);
        }
      });
    } else {
      console.log('❌ Nenhuma sessão encontrada no banco de dados');
    }

    // Verificar integração específica
    console.log('\n🔍 Verificando integração específica...');
    const credentialId = '68f79556-8622-4565-9d31-1554c52b6330';

    const credentialSessions = await prisma.whatsappSession.findMany({
      where: {
        credentialId: credentialId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(`📊 Sessões da integração ${credentialId}: ${credentialSessions.length}`);

    if (credentialSessions.length > 0) {
      credentialSessions.forEach((session, index) => {
        console.log(`\n${index + 1}. Sessão: ${session.name} (${session.sessionId})`);
        console.log(`   Status: ${session.status}`);
        console.log(`   WAHA ID: ${session.wahaSessionId}`);
      });
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkWahaSessionsDB()
  .then(() => {
    console.log('\n✅ Verificação concluída!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erro na verificação:', error);
    process.exit(1);
  });
