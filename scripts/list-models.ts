import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listModels() {
  console.log('📋 Listando todos os modelos disponíveis...\n');

  try {
    const models = await prisma.model.findMany({
      include: {
        app: true,
      },
      orderBy: [
        { app: { name: 'asc' } },
        { name: 'asc' },
      ],
    });

    if (models.length === 0) {
      console.log('❌ Nenhum modelo encontrado');
      return;
    }

    console.log(`📊 Total de modelos: ${models.length}\n`);

    let currentApp = '';
    models.forEach((model) => {
      const appName = model.app?.name || 'N/A';
      
      if (appName !== currentApp) {
        console.log(`\n🏢 ${appName} (${model.app?.slug || 'N/A'})`);
        currentApp = appName;
      }
      
      console.log(`   📝 ${model.name} (${model.slug})`);
      console.log(`      ID: ${model.id}`);
      console.log(`      Status: ${model.status}`);
    });

  } catch (error) {
    console.error('❌ Erro ao listar modelos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listModels();
