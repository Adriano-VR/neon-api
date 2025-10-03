import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAgentConfig() {
  console.log('🔍 Verificando configuração do agente "Contador de piadas"...\n');

  try {
    // Buscar o agente "Contador de piadas"
    const agent = await prisma.agent.findFirst({
      where: {
        slug: 'contador-de-piadas-928897',
      },
      include: {
        currentModel: {
          include: {
            app: true,
          },
        },
      },
    });

    if (!agent) {
      console.error('❌ Agente "Contador de piadas" não encontrado');
      return;
    }

    console.log(`📱 Agente encontrado: ${agent.name} (${agent.slug})`);
    console.log(`🔧 Status: ${agent.status}`);
    console.log(`📝 Instruções: ${agent.instructions.substring(0, 100)}...`);

    if (!agent.currentModel) {
      console.error('❌ Agente não tem modelo configurado');
      return;
    }

    console.log(`\n🤖 Modelo atual:`);
    console.log(`   Nome: ${agent.currentModel.name}`);
    console.log(`   Slug: ${agent.currentModel.slug}`);
    console.log(`   App: ${agent.currentModel.app?.name} (${agent.currentModel.app?.slug})`);

    const appSettings = agent.currentModel.app?.settings as any;
    if (appSettings?.apiKey) {
      console.log(`   ✅ API Key configurada: ${appSettings.apiKey.substring(0, 20)}...`);
    } else {
      console.error(`   ❌ API Key não configurada`);
    }

    // Verificar se o modelo é Z-AI
    if (agent.currentModel.app?.slug === 'zai') {
      console.log(`\n✅ Agente configurado corretamente com Z-AI`);
    } else {
      console.log(`\n⚠️ Agente não está usando Z-AI. Modelo atual: ${agent.currentModel.app?.slug}`);
      
      // Buscar o modelo Z-AI
      const zaiModel = await prisma.model.findFirst({
        where: {
          app: {
            slug: 'zai',
          },
          slug: 'glm-4-5-flash',
        },
        include: {
          app: true,
        },
      });

      if (zaiModel) {
        console.log(`\n🔄 Atualizando agente para usar Z-AI...`);
        
        await prisma.agent.update({
          where: { id: agent.id },
          data: {
            currentModelId: zaiModel.id,
          },
        });

        console.log(`✅ Agente atualizado para usar Z-AI (${zaiModel.slug})`);
      } else {
        console.error(`❌ Modelo Z-AI glm-4-5-flash não encontrado`);
      }
    }

  } catch (error) {
    console.error('❌ Erro ao verificar configuração do agente:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAgentConfig();
