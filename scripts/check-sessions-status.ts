#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSessionsStatus() {
  console.log('📊 Verificando status das sessões WhatsApp...');

  try {
    // Buscar todas as sessões
    const allSessions = await prisma.whatsappSession.findMany({
      select: {
        id: true,
        sessionId: true,
        phoneNumber: true,
        credentialId: true,
        name: true,
        status: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`📊 Total de sessões no banco: ${allSessions.length}`);

    // Agrupar por status
    const sessionsByStatus = new Map<string, typeof allSessions>();
    for (const session of allSessions) {
      const status = session.status;
      if (!sessionsByStatus.has(status)) {
        sessionsByStatus.set(status, []);
      }
      sessionsByStatus.get(status)!.push(session);
    }

    console.log('\n📋 Sessões por status:');
    for (const [status, sessions] of sessionsByStatus) {
      console.log(`\n${status} (${sessions.length} sessões):`);
      sessions.forEach((session, index) => {
        console.log(`  ${index + 1}. ${session.name} (${session.sessionId})`);
        console.log(`     Telefone: ${session.phoneNumber}`);
        console.log(`     Ativa: ${session.isActive}`);
        console.log(`     Criada: ${session.createdAt}`);
        console.log(`     Atualizada: ${session.updatedAt}`);
      });
    }

    // Verificar sessões ativas
    const activeSessions = allSessions.filter(s => s.isActive);
    console.log(`\n✅ Sessões ativas: ${activeSessions.length}`);

    // Verificar sessões conectadas
    const connectedSessions = allSessions.filter(s => s.status === 'CONNECTED');
    console.log(`🔗 Sessões conectadas: ${connectedSessions.length}`);

    // Verificar conflitos por telefone
    const sessionsByPhone = new Map<string, typeof allSessions>();
    for (const session of allSessions) {
      if (session.phoneNumber) {
        if (!sessionsByPhone.has(session.phoneNumber)) {
          sessionsByPhone.set(session.phoneNumber, []);
        }
        sessionsByPhone.get(session.phoneNumber)!.push(session);
      }
    }

    console.log('\n📱 Sessões por número de telefone:');
    for (const [phone, sessions] of sessionsByPhone) {
      console.log(`\n${phone} (${sessions.length} sessões):`);
      sessions.forEach((session, index) => {
        console.log(`  ${index + 1}. ${session.name} (${session.sessionId})`);
        console.log(`     Status: ${session.status} | Ativa: ${session.isActive}`);
        console.log(`     Criada: ${session.createdAt}`);
      });
    }

    // Verificar conflitos
    let conflictsFound = 0;
    for (const [phone, sessions] of sessionsByPhone) {
      const activeSessionsForPhone = sessions.filter(s => s.isActive);
      if (activeSessionsForPhone.length > 1) {
        conflictsFound++;
        console.log(`\n⚠️ CONFLITO: ${activeSessionsForPhone.length} sessões ativas para ${phone}`);
        activeSessionsForPhone.forEach((session, index) => {
          console.log(`  ${index + 1}. ${session.name} (${session.sessionId}) - ${session.status}`);
        });
      }
    }

    if (conflictsFound === 0) {
      console.log('\n✅ Nenhum conflito de sessão encontrado!');
    } else {
      console.log(`\n⚠️ ${conflictsFound} conflitos de sessão encontrados`);
    }

  } catch (error) {
    console.error('❌ Erro ao verificar sessões:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
checkSessionsStatus()
  .then(() => {
    console.log('\n🎉 Verificação concluída!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Erro fatal:', error);
    process.exit(1);
  });

