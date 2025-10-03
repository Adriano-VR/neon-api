import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function setupGeminiApiKey() {
  console.log('🔧 Configurando API key do Gemini...\n');

  try {
    // Buscar o app Google
    const googleApp = await prisma.app.findFirst({
      where: {
        slug: 'google',
      },
    });

    if (!googleApp) {
      console.error('❌ App Google não encontrado');
      return;
    }

    console.log(`📱 App encontrado: ${googleApp.name} (${googleApp.slug})`);

    // API key do Gemini (fornecida pelo usuário)
    const geminiApiKey = 'AIzaSyDhoeZAysOjEfkMMDhMS4GGNCdsLyMO75k';
    
    // Atualizar as configurações do app
    const currentSettings = googleApp.settings as any || {};
    const updatedSettings = {
      ...currentSettings,
      apiKey: geminiApiKey,
    };

    await prisma.app.update({
      where: { id: googleApp.id },
      data: {
        settings: updatedSettings,
      },
    });

    console.log('✅ API key do Gemini configurada com sucesso!');
    console.log(`   App: ${googleApp.name}`);
    console.log(`   API Key: ${geminiApiKey.substring(0, 20)}...`);
    console.log(`   Modelos disponíveis:`);

    // Listar os modelos do Google
    const googleModels = await prisma.model.findMany({
      where: {
        appId: googleApp.id,
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    googleModels.forEach((model) => {
      console.log(`   - ${model.name} (${model.slug})`);
    });

  } catch (error) {
    console.error('❌ Erro ao configurar API key do Gemini:', error);
  } finally {
    await prisma.$disconnect();
  }
}

setupGeminiApiKey();
