import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateCredentialStatus() {
  try {
    console.log('🔄 Atualizando status da integração WhatsApp...');

    // Buscar a integração WhatsApp específica
    const credential = await prisma.credential.findFirst({
      where: {
        provider: 'whatsapp',
        slug: 'marco-8035',
        workspaceId: 'd0841556-3468-4bbe-8f5f-21e555259656', // ID do workspace das imagens
      },
    });

    if (!credential) {
      console.log('❌ Integração não encontrada');
      return;
    }

    console.log('📋 Integração encontrada:', {
      id: credential.id,
      name: credential.name,
      status: credential.status,
      provider: credential.provider,
    });

    // Atualizar para status active
    const updatedCredential = await prisma.credential.update({
      where: { id: credential.id },
      data: { status: 'active' },
    });

    console.log('✅ Integração atualizada:', {
      id: updatedCredential.id,
      name: updatedCredential.name,
      status: updatedCredential.status,
    });

    // Verificar se há sessões ativas
    const sessions = await prisma.whatsappSession.findMany({
      where: {
        credentialId: credential.id,
        isActive: true,
        status: 'CONNECTED',
      },
    });

    console.log('📱 Sessões ativas encontradas:', sessions.length);
    sessions.forEach(session => {
      console.log('  - Sessão:', session.sessionId, 'Status:', session.status);
    });

  } catch (error) {
    console.error('❌ Erro ao atualizar integração:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateCredentialStatus();
