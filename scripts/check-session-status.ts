#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSessionStatus() {
  const sessionId = '5c17b02b-b85d-4fe4-97aa-0c7481888485'; // pedro session
  const credentialId = 'ba3d205e-abbe-4ce4-9397-006714db6307';

  console.log('📊 Verificando status da sessão...');
  console.log(`Session ID: ${sessionId}`);
  console.log(`Credential ID: ${credentialId}`);

  try {
    // Buscar sessão no banco
    const session = await prisma.whatsappSession.findFirst({
      where: { sessionId, credentialId },
      include: {
        credential: {
          select: {
            workspaceId: true,
            name: true
          }
        }
      }
    });

    if (!session) {
      console.log('❌ Sessão não encontrada no banco');
      return;
    }

    console.log('\n📋 Informações da Sessão:');
    console.log(`  Nome: ${session.name}`);
    console.log(`  Status: ${session.status}`);
    console.log(`  Ativa: ${session.isActive}`);
    console.log(`  Telefone: ${session.phoneNumber}`);
    console.log(`  Workspace ID: ${session.credential?.workspaceId}`);
    console.log(`  Integração: ${session.credential?.name}`);
    console.log(`  Criada: ${session.createdAt}`);
    console.log(`  Atualizada: ${session.updatedAt}`);

    // Verificar se há sessões ativas no mesmo workspace
    if (session.credential?.workspaceId) {
      const activeSessionsInWorkspace = await prisma.whatsappSession.findMany({
        where: {
          credential: {
            workspaceId: session.credential.workspaceId
          },
          isActive: true,
          status: { in: ['CONNECTED', 'CONNECTING'] }
        },
        select: {
          sessionId: true,
          name: true,
          status: true,
          phoneNumber: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' }
      });

      console.log('\n🔍 Sessões Ativas no Workspace:');
      if (activeSessionsInWorkspace.length === 0) {
        console.log('  ❌ Nenhuma sessão ativa encontrada no workspace');
      } else {
        activeSessionsInWorkspace.forEach((activeSession, index) => {
          console.log(`  ${index + 1}. ${activeSession.name} (${activeSession.sessionId})`);
          console.log(`     Status: ${activeSession.status}`);
          console.log(`     Telefone: ${activeSession.phoneNumber}`);
          console.log(`     Criada: ${activeSession.createdAt}`);
        });
      }
    }

    // Verificar se há sessões com o mesmo telefone
    if (session.phoneNumber) {
      const sessionsWithSamePhone = await prisma.whatsappSession.findMany({
        where: {
          phoneNumber: session.phoneNumber
        },
        select: {
          sessionId: true,
          name: true,
          status: true,
          isActive: true,
          credentialId: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' }
      });

      console.log('\n📱 Sessões com o Mesmo Telefone:');
      sessionsWithSamePhone.forEach((phoneSession, index) => {
        console.log(`  ${index + 1}. ${phoneSession.name} (${phoneSession.sessionId})`);
        console.log(`     Status: ${phoneSession.status} | Ativa: ${phoneSession.isActive}`);
        console.log(`     Credential ID: ${phoneSession.credentialId}`);
        console.log(`     Criada: ${phoneSession.createdAt}`);
      });
    }

    // Recomendações
    console.log('\n💡 Recomendações:');
    if (!session.isActive) {
      console.log('  ⚠️ Esta sessão está inativa');
      if (session.credential?.workspaceId) {
        const hasActiveInWorkspace = await prisma.whatsappSession.findFirst({
          where: {
            credential: {
              workspaceId: session.credential.workspaceId
            },
            isActive: true,
            status: { in: ['CONNECTED', 'CONNECTING'] }
          }
        });

        if (hasActiveInWorkspace) {
          console.log(`  ✅ Use a sessão ativa: ${hasActiveInWorkspace.name} (${hasActiveInWorkspace.sessionId})`);
        } else {
          console.log('  🔄 Ative uma sessão no workspace ou reconecte esta sessão');
        }
      }
    } else if (session.status !== 'CONNECTED') {
      console.log('  🔄 Sessão ativa mas não conectada - aguarde a conexão ou reconecte');
    } else {
      console.log('  ✅ Sessão está ativa e conectada');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar sessão:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
checkSessionStatus()
  .then(() => {
    console.log('\n🎉 Verificação concluída!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Erro fatal:', error);
    process.exit(1);
  });

