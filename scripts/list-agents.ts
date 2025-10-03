import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listAgents() {
  console.log('📋 Listando todos os agentes...\n');

  try {
    const agents = await prisma.agent.findMany({
      include: {
        currentModel: {
          include: {
            app: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (agents.length === 0) {
      console.log('❌ Nenhum agente encontrado');
      return;
    }

    console.log(`📊 Total de agentes: ${agents.length}\n`);

    agents.forEach((agent, index) => {
      console.log(`${index + 1}. ${agent.name} (${agent.slug})`);
      console.log(`   Status: ${agent.status}`);
      console.log(`   Modelo: ${agent.currentModel?.name || 'N/A'} (${agent.currentModel?.slug || 'N/A'})`);
      console.log(`   App: ${agent.currentModel?.app?.name || 'N/A'} (${agent.currentModel?.app?.slug || 'N/A'})`);
      
      const appSettings = agent.currentModel?.app?.settings as any;
      if (appSettings?.apiKey) {
        console.log(`   ✅ API Key: ${appSettings.apiKey.substring(0, 20)}...`);
      } else {
        console.log(`   ❌ API Key: Não configurada`);
      }
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erro ao listar agentes:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listAgents();

