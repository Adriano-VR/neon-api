import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testWidgetContacts() {
  console.log('🧪 Testando sistema de contatos do widget...');

  try {
    // Buscar um agente para teste
    const agent = await prisma.agent.findFirst({
      where: { 
        status: 'ACTIVE',
        deletedAt: null,
      },
      select: { id: true, name: true },
    });

    if (!agent) {
      console.log('❌ Nenhum agente ativo encontrado para teste');
      return;
    }

    console.log('✅ Agente encontrado:', agent.name, agent.id);

    // Testar criação de contato
    const testUserId = `test-widget-user-${Date.now()}`;
    const testContact = await prisma.widgetContact.create({
      data: {
        agentId: agent.id,
        userId: testUserId,
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Test Browser)',
        country: 'Brasil',
        city: 'São Paulo',
        metadata: {
          test: true,
          timestamp: new Date().toISOString(),
        },
      },
    });

    console.log('✅ Contato criado:', testContact.id);

    // Testar criação de mensagem
    const testMessage = await prisma.widgetMessage.create({
      data: {
        widgetContactId: testContact.id,
        message: 'Olá! Esta é uma mensagem de teste.',
        role: 'USER',
        metadata: {
          test: true,
        },
      },
    });

    console.log('✅ Mensagem criada:', testMessage.id);

    // Testar busca de contato
    const foundContact = await prisma.widgetContact.findUnique({
      where: {
        agentId_userId: {
          agentId: agent.id,
          userId: testUserId,
        },
      },
      include: {
        messages: true,
      },
    });

    console.log('✅ Contato encontrado:', {
      id: foundContact?.id,
      visitCount: foundContact?.visitCount,
      messageCount: foundContact?.messages.length,
    });

    // Testar estatísticas
    const stats = await prisma.widgetContact.aggregate({
      where: { agentId: agent.id },
      _count: {
        id: true,
      },
    });

    console.log('✅ Estatísticas:', {
      totalContacts: stats._count.id,
    });

    // Limpar dados de teste
    await prisma.widgetMessage.deleteMany({
      where: { widgetContactId: testContact.id },
    });

    await prisma.widgetContact.delete({
      where: { id: testContact.id },
    });

    console.log('✅ Dados de teste removidos');

    console.log('🎉 Teste concluído com sucesso!');

  } catch (error) {
    console.error('❌ Erro no teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testWidgetContacts();
