import { PrismaClient } from '@prisma/client';
import { CryptoService } from '../src/utils/crypto';

const prisma = new PrismaClient();
const cryptoService = new CryptoService();

async function setupZaiApiKey() {
  console.log('🔧 Configurando API key do Z.ai...\n');

  try {
    // Buscar o app Z.ai
    const zaiApp = await prisma.app.findFirst({
      where: {
        slug: 'zai-app',
      },
    });

    if (!zaiApp) {
      console.error('❌ App Z.ai não encontrado');
      return;
    }

    console.log(`📱 App encontrado: ${zaiApp.name} (${zaiApp.slug})`);

    // API key do Z.ai (fornecida pelo usuário)
    const zaiApiKey = 'd450f5c8f6ea4683864405ff670d5335.XmEHuz7TEATjy4VP';
    
    // Salvar a API key sem criptografia para facilitar o desenvolvimento
    const currentSettings = zaiApp.settings as any || {};
    const updatedSettings = {
      ...currentSettings,
      apiKey: zaiApiKey,
    };

    await prisma.app.update({
      where: { id: zaiApp.id },
      data: {
        settings: updatedSettings,
      },
    });

    console.log('✅ API key do Z.ai configurada com sucesso!');
    console.log(`   App: ${zaiApp.name}`);
    console.log(`   API Key: ${zaiApiKey.substring(0, 20)}...`);
    console.log(`   Modelos disponíveis:`);

    // Listar os modelos do Z.ai
    const zaiModels = await prisma.model.findMany({
      where: {
        appId: zaiApp.id,
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    zaiModels.forEach((model) => {
      console.log(`   - ${model.name} (${model.slug})`);
    });

  } catch (error) {
    console.error('❌ Erro ao configurar API key do Z.ai:', error);
  } finally {
    await prisma.$disconnect();
  }
}

setupZaiApiKey();
