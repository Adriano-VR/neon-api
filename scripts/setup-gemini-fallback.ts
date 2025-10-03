import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function setupGeminiFallback() {
  console.log('🔄 Configurando Gemini como fallback temporário...\n');

  try {
    // Buscar o modelo Gemini
    const geminiModel = await prisma.model.findFirst({
      where: {
        app: {
          slug: 'google',
        },
        slug: 'gemini-flash',
      },
      include: {
        app: true,
      },
    });

    if (!geminiModel) {
      console.error('❌ Modelo Gemini não encontrado');
      return;
    }

    console.log(`✅ Modelo Gemini encontrado: ${geminiModel.name} (${geminiModel.slug})`);

    // Configurar API key do Gemini na app
    await prisma.app.update({
      where: { id: geminiModel.appId },
      data: {
        settings: {
          // Use uma API key válida do Gemini aqui
          apiKey: 'AIzaSyDummy_Replace_With_Valid_Gemini_Key',
        },
      },
    });

    // Atualizar o agente para usar Gemini temporariamente
    const agent = await prisma.agent.findFirst({
      where: {
        slug: 'contador-de-piadas-928897',
      },
    });

    if (!agent) {
      console.error('❌ Agente não encontrado');
      return;
    }

    await prisma.agent.update({
      where: { id: agent.id },
      data: {
        currentModelId: geminiModel.id,
      },
    });

    console.log(`✅ Agente "${agent.name}" configurado para usar Gemini temporariamente`);
    console.log('\n⚠️ IMPORTANTE: Configure uma API key válida do Gemini para funcionar completamente');
    console.log('⚠️ Ou recarregue o saldo da conta Z-AI para voltar a usar o GLM-4.5');

  } catch (error) {
    console.error('❌ Erro ao configurar fallback:', error);
  } finally {
    await prisma.$disconnect();
  }
}

setupGeminiFallback();
