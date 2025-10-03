import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkCredentialAgent() {
  try {
    console.log('🔍 Verificando integrações e agentes...\n');

    // Buscar todas as integrações WhatsApp
    const credentials = await prisma.credential.findMany({
      where: {
        provider: 'whatsapp',
      },
      include: {
        agent: {
          include: {
            currentModel: true,
            workspace: true,
          },
        },
        workspace: true,
        app: true,
        whatsappSessions: {
          where: {
            isActive: true,
          },
        },
      },
    });

    console.log(`📊 Total de integrações WhatsApp: ${credentials.length}\n`);

    credentials.forEach((credential, index) => {
      console.log(`--- Integração ${index + 1} ---`);
      console.log(`ID: ${credential.id}`);
      console.log(`Nome: ${credential.name || 'Sem nome'}`);
      console.log(`Slug: ${credential.slug}`);
      console.log(`Status: ${credential.status}`);
      console.log(`Provider: ${credential.provider}`);
      console.log(`Workspace: ${credential.workspace?.name || 'N/A'}`);
      console.log(`App: ${credential.app.name}`);
      console.log(`Agent ID: ${credential.agentId || 'NÃO VINCULADO'}`);

      if (credential.agent) {
        console.log(`Agente: ${credential.agent.name}`);
        console.log(`Status do Agente: ${credential.agent.status}`);
        console.log(`Modelo: ${credential.agent.currentModel?.name || 'N/A'}`);
      } else {
        console.log(`❌ Agente: NÃO VINCULADO`);
      }

      console.log(`Sessões Ativas: ${credential.whatsappSessions.length}`);
      credential.whatsappSessions.forEach(session => {
        console.log(`  - ${session.sessionId} (${session.status})`);
      });

      console.log('');
    });

    // Verificar se há agentes disponíveis
    const agents = await prisma.agent.findMany({
      where: {
        status: 'active',
      },
      include: {
        currentModel: true,
        workspace: true,
      },
    });

    console.log(`🤖 Agentes ativos disponíveis: ${agents.length}`);
    agents.forEach(agent => {
      console.log(`- ${agent.name} (${agent.id}) - ${agent.workspace?.name || 'N/A'}`);
    });

  } catch (error) {
    console.error('❌ Erro ao verificar integrações:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkCredentialAgent();
