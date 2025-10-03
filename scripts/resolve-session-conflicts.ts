#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function resolveSessionConflicts() {
  console.log('🔧 Iniciando resolução de conflitos de sessão WhatsApp...');

  try {
    // Buscar todas as sessões ativas
    const activeSessions = await prisma.whatsappSession.findMany({
      where: {
        isActive: true,
        status: { in: ['CONNECTED', 'CONNECTING'] }
      },
      select: {
        id: true,
        sessionId: true,
        phoneNumber: true,
        credentialId: true,
        name: true,
        status: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`📊 Encontradas ${activeSessions.length} sessões ativas`);

    // Agrupar por número de telefone
    const sessionsByPhone = new Map<string, typeof activeSessions>();
    for (const session of activeSessions) {
      if (session.phoneNumber) {
        if (!sessionsByPhone.has(session.phoneNumber)) {
          sessionsByPhone.set(session.phoneNumber, []);
        }
        sessionsByPhone.get(session.phoneNumber)!.push(session);
      }
    }

    let conflictsResolved = 0;

    // Verificar e resolver conflitos
    for (const [phone, sessions] of sessionsByPhone) {
      if (sessions.length > 1) {
        console.log(`⚠️ CONFLITO DETECTADO: ${sessions.length} sessões ativas para telefone ${phone}`);

        sessions.forEach((session, index) => {
          console.log(`  ${index + 1}. ${session.name} (${session.sessionId}) - ${session.status} - Criado: ${session.createdAt}`);
        });

        // Manter apenas a sessão mais recente
        const sessionsToDeactivate = sessions.slice(1);

        for (const session of sessionsToDeactivate) {
          console.log(`🧹 Desativando sessão: ${session.sessionId} (${session.name})`);

          await prisma.whatsappSession.update({
            where: { id: session.id },
            data: { isActive: false, status: 'DISCONNECTED' },
          });

          conflictsResolved++;
        }

        console.log(`✅ Conflito resolvido para telefone ${phone}`);
      }
    }

    if (conflictsResolved === 0) {
      console.log('✅ Nenhum conflito de sessão encontrado!');
    } else {
      console.log(`✅ Resolvidos ${conflictsResolved} conflitos de sessão`);
    }

    // Mostrar status final
    const finalActiveSessions = await prisma.whatsappSession.findMany({
      where: {
        isActive: true,
        status: { in: ['CONNECTED', 'CONNECTING'] }
      },
      select: {
        sessionId: true,
        phoneNumber: true,
        name: true,
        status: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log('\n📊 Status final das sessões ativas:');
    finalActiveSessions.forEach((session, index) => {
      console.log(`  ${index + 1}. ${session.name} (${session.sessionId}) - ${session.phoneNumber} - ${session.status}`);
    });

  } catch (error) {
    console.error('❌ Erro ao resolver conflitos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
resolveSessionConflicts()
  .then(() => {
    console.log('🎉 Script concluído com sucesso!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Erro fatal:', error);
    process.exit(1);
  });

