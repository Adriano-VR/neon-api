import { PrismaClient } from '@prisma/client';
import { PRODUCTS_SEED } from '../prisma/seeds/basic/plans';

const prisma = new PrismaClient();

async function migrateBillingPlanToProduct() {
  console.log('🚀 Iniciando migração de BillingPlan para Product/Price...');

  try {
    // 1. Criar produtos com seus preços
    console.log('📦 Criando produtos com preços...');
    for (const productData of PRODUCTS_SEED) {
      const product = await prisma.product.upsert({
        where: { id: productData.id },
        update: productData,
        create: productData,
      });
      console.log(`✅ Produto criado: ${product.name}`);
      
      // Os preços já são criados automaticamente com o produto devido ao relacionamento
      const prices = await prisma.price.findMany({
        where: { productId: product.id },
      });
      console.log(`✅ ${prices.length} preços criados para ${product.name}`);
    }

    // 3. Migrar assinaturas existentes (se houver)
    console.log('🔄 Migrando assinaturas existentes...');
    const existingSubscriptions = await prisma.billingSubscription.findMany({
      include: {
        plan: true,
      },
    });

    for (const subscription of existingSubscriptions) {
      if (subscription.plan) {
        // Encontrar o preço correspondente baseado no plano
        const price = await prisma.price.findFirst({
          where: {
            product: {
              slug: subscription.plan.slug,
            },
            type: 'RECURRING',
            recurring: {
              path: ['interval'],
              equals: subscription.plan.interval.toLowerCase(),
            },
          },
        });

        if (price) {
          await prisma.billingSubscription.update({
            where: { id: subscription.id },
            data: {
              priceId: price.id,
            },
          });
          console.log(`✅ Assinatura migrada: ${subscription.id} -> ${price.id}`);
        } else {
          console.log(`⚠️  Preço não encontrado para plano: ${subscription.plan.slug}`);
        }
      }
    }

    // 4. Migrar addons existentes
    console.log('🔧 Migrando addons...');
    const existingAddons = await prisma.billingAddon.findMany({
      include: {
        plan: true,
      },
    });

    for (const addon of existingAddons) {
      if (addon.plan) {
        const product = await prisma.product.findFirst({
          where: {
            slug: addon.plan.slug,
          },
        });

        if (product) {
          await prisma.billingAddon.update({
            where: { id: addon.id },
            data: {
              productId: product.id,
            },
          });
          console.log(`✅ Addon migrado: ${addon.id} -> ${product.id}`);
        }
      }
    }

    console.log('🎉 Migração concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar migração se chamado diretamente
if (require.main === module) {
  migrateBillingPlanToProduct()
    .then(() => {
      console.log('✅ Script de migração executado com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro no script de migração:', error);
      process.exit(1);
    });
}

export { migrateBillingPlanToProduct };


