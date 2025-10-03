import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testWidgetThreads() {
  console.log('🧪 Testando criação de threads e dialogs do widget...');

  try {
    // Buscar um agente para teste
    const agent = await prisma.agent.findFirst({
      where: { 
        status: 'ACTIVE',
        deletedAt: null,
      },
      select: { id: true, name: true, workspaceId: true },
    });

    if (!agent) {
      console.log('❌ Nenhum agente ativo encontrado para teste');
      return;
    }

    console.log('✅ Agente encontrado:', agent.name, agent.id);

    // Criar usuário temporário
    const testUserId = `test-widget-user-${Date.now()}`;
    const uniqueUsername = `widget-test-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const tempUser = await prisma.profile.create({
      data: {
        id: testUserId,
        name: `Widget Test User ${testUserId.substring(0, 8)}`,
        email: `widget-test-${testUserId}@temp.local`,
        username: uniqueUsername,
        role: 'VIEWER',
        emailConfirmed: false,
      },
    });

    console.log('✅ Usuário temporário criado:', tempUser.id);

    // Adicionar usuário ao workspace
    await prisma.workspaceMember.create({
      data: {
        profile: {
          connect: { id: testUserId },
        },
        workspace: {
          connect: { id: agent.workspaceId },
        },
        role: 'VIEWER',
      },
    });

    console.log('✅ Usuário adicionado ao workspace');

    // Criar contato do widget
    const widgetContact = await prisma.widgetContact.create({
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

    console.log('✅ Contato do widget criado:', widgetContact.id);

    // Criar thread
    const thread = await prisma.thread.create({
      data: {
        title: `Widget Test Thread - ${new Date().toLocaleString()}`,
        type: 'AGENT',
        status: 'active',
        metadata: {
          source: 'widget',
          widgetContactId: widgetContact.id,
          test: true,
          createdAt: new Date().toISOString(),
        },
        // Criar ThreadMembers
        members: {
          create: [
            {
              entity: 'AGENT',
              entityId: agent.id,
              status: 'active',
              metadata: {
                agentId: agent.id,
                source: 'widget',
                test: true,
              },
            },
            {
              entity: 'USER',
              entityId: testUserId,
              status: 'active',
              metadata: {
                userId: testUserId,
                source: 'widget',
                test: true,
              },
            },
          ],
        },
      },
      include: {
        members: true,
      },
    });

    console.log('✅ Thread criada:', {
      id: thread.id,
      title: thread.title,
      membersCount: thread.members.length,
    });

    // Criar dialog inicial
    const initialDialog = await prisma.dialog.create({
      data: {
        threadId: thread.id,
        sender: {
          entity: 'SYSTEM',
          identifier: 'system',
          name: 'Sistema',
          app: 'WIDGET',
        },
        destination: {
          entity: 'USER',
          identifier: testUserId,
          name: 'Usuário',
          app: 'WIDGET',
        },
        content: {
          type: 'TEXT',
          payload: {
            text: 'Thread de teste criada via widget',
          },
        },
        metadata: {
          type: 'widget_thread_created',
          agentId: agent.id,
          userId: testUserId,
          widgetContactId: widgetContact.id,
          test: true,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date(),
      },
    });

    console.log('✅ Dialog inicial criado:', initialDialog.id);

    // Criar mensagem do usuário
    const userDialog = await prisma.dialog.create({
      data: {
        threadId: thread.id,
        sender: {
          entity: 'USER',
          identifier: testUserId,
          name: tempUser.name,
          app: 'WIDGET',
        },
        destination: {
          entity: 'AGENT',
          identifier: agent.id,
          name: agent.name,
          app: 'AGENT',
        },
        content: {
          type: 'TEXT',
          payload: {
            text: 'Esta é uma mensagem de teste do widget',
          },
        },
        metadata: {
          userId: testUserId,
          agentId: agent.id,
          source: 'widget',
          test: true,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date(),
      },
    });

    console.log('✅ Mensagem do usuário criada:', userDialog.id);

    // Criar resposta do agente
    const agentDialog = await prisma.dialog.create({
      data: {
        threadId: thread.id,
        sender: {
          entity: 'AGENT',
          identifier: agent.id,
          name: agent.name,
          app: 'AGENT',
        },
        destination: {
          entity: 'USER',
          identifier: testUserId,
          name: tempUser.name,
          app: 'WIDGET',
        },
        content: {
          type: 'TEXT',
          payload: {
            text: 'Esta é uma resposta de teste do agente via widget',
          },
        },
        metadata: {
          userId: testUserId,
          agentId: agent.id,
          source: 'widget',
          test: true,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date(),
      },
    });

    console.log('✅ Resposta do agente criada:', agentDialog.id);

    // Verificar dados criados
    const threadWithDialogs = await prisma.thread.findUnique({
      where: { id: thread.id },
      include: {
        members: true,
        dialogs: {
          orderBy: { timestamp: 'asc' },
        },
      },
    });

    console.log('📊 Dados finais:', {
      threadId: threadWithDialogs?.id,
      membersCount: threadWithDialogs?.members.length,
      dialogsCount: threadWithDialogs?.dialogs.length,
      dialogs: threadWithDialogs?.dialogs.map(d => ({
        id: d.id,
        sender: d.sender,
        content: d.content,
      })),
    });

    // Limpar dados de teste
    await prisma.dialog.deleteMany({
      where: { threadId: thread.id },
    });

    await prisma.threadMember.deleteMany({
      where: { threadId: thread.id },
    });

    await prisma.thread.delete({
      where: { id: thread.id },
    });

    await prisma.widgetMessage.deleteMany({
      where: { widgetContactId: widgetContact.id },
    });

    await prisma.widgetContact.delete({
      where: { id: widgetContact.id },
    });

    await prisma.workspaceMember.deleteMany({
      where: { 
        profile: { id: testUserId },
      },
    });

    await prisma.profile.delete({
      where: { id: testUserId },
    });

    console.log('✅ Dados de teste removidos');
    console.log('🎉 Teste de threads e dialogs concluído com sucesso!');

  } catch (error) {
    console.error('❌ Erro no teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testWidgetThreads();
