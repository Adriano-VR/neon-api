#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';
import { StripeClient } from './src/stripe';

const prisma = new PrismaClient();

// Inicializar Stripe
const stripe = new StripeClient().getClient();

async function checkStripeSync() {
  console.log('🔍 Verificando status da sincronização com o Stripe...\n');

  try {
    // 1. Verificar assinaturas com IDs de seed
    const seedSubscriptions = await prisma.billingSubscription.findMany({
      where: {
        OR: [
          { stripeCustomerId: { contains: '_seed_' } },
          { stripeCustomerId: { startsWith: 'cus_seed_' } },
          { stripeSubscriptionId: { contains: '_seed_' } },
        ],
      },
      include: {
        workspace: {
          include: {
            createdBy: true,
          },
        },
        price: {
          include: {
            product: true,
          },
        },
      },
    });

    console.log(`📋 Assinaturas com dados de seed: ${seedSubscriptions.length}`);

    if (seedSubscriptions.length > 0) {
      console.log('\n❌ Assinaturas que precisam de sincronização:');
      seedSubscriptions.forEach(sub => {
        console.log(`  - ${sub.workspace.name} (${sub.workspace.createdBy?.email})`);
        console.log(`    Customer ID: ${sub.stripeCustomerId}`);
        console.log(`    Subscription ID: ${sub.stripeSubscriptionId}`);
      });
    }

    // 2. Verificar assinaturas com IDs reais do Stripe
    const realSubscriptions = await prisma.billingSubscription.findMany({
      where: {
        AND: [
          { stripeCustomerId: { not: null } },
          { stripeSubscriptionId: { not: null } },
          { stripeCustomerId: { not: { contains: '_seed_' } } },
          { stripeSubscriptionId: { not: { contains: '_seed_' } } },
        ],
      },
      include: {
        workspace: {
          include: {
            createdBy: true,
          },
        },
        price: {
          include: {
            product: true,
          },
        },
      },
    });

    console.log(`\n✅ Assinaturas sincronizadas com Stripe: ${realSubscriptions.length}`);

    // 3. Verificar se os IDs reais existem no Stripe
    console.log('\n🔍 Verificando IDs no Stripe...');

    for (const sub of realSubscriptions) {
      try {
        // Verificar customer
        const customer = await stripe.customers.retrieve(sub.stripeCustomerId!);
        console.log(`✅ Customer ${sub.stripeCustomerId} existe no Stripe (${customer.email})`);

        // Verificar subscription
        const subscription = await stripe.subscriptions.retrieve(sub.stripeSubscriptionId!);
        console.log(`✅ Subscription ${sub.stripeSubscriptionId} existe no Stripe (${subscription.status})`);

      } catch (error) {
        console.log(`❌ Erro ao verificar IDs para ${sub.workspace.name}:`, error);
      }
    }

    // 4. Verificar produtos e preços
    console.log('\n📦 Verificando produtos e preços...');

    const products = await prisma.product.findMany({
      include: {
        prices: true,
      },
    });

    for (const product of products) {
      const stripeProductId = (product.metadata as any)?.stripeProductId;

      if (stripeProductId) {
        try {
          const stripeProduct = await stripe.products.retrieve(stripeProductId);
          console.log(`✅ Produto ${product.name} sincronizado (${stripeProduct.id})`);

          // Verificar preços
          for (const price of product.prices) {
            const stripePriceId = (price.metadata as any)?.stripePriceId;

            if (stripePriceId) {
              try {
                const stripePrice = await stripe.prices.retrieve(stripePriceId);
                console.log(`  ✅ Preço ${price.unitAmount / 100} ${price.currency} sincronizado (${stripePrice.id})`);
              } catch (error) {
                console.log(`  ❌ Preço ${stripePriceId} não encontrado no Stripe`);
              }
            } else {
              console.log(`  ⚠️ Preço ${price.id} não tem stripePriceId`);
            }
          }
        } catch (error) {
          console.log(`❌ Produto ${stripeProductId} não encontrado no Stripe`);
        }
      } else {
        console.log(`⚠️ Produto ${product.name} não tem stripeProductId`);
      }
    }

    // 5. Resumo
    console.log('\n📊 RESUMO:');
    console.log(`  - Assinaturas com seed: ${seedSubscriptions.length}`);
    console.log(`  - Assinaturas sincronizadas: ${realSubscriptions.length}`);
    console.log(`  - Total de assinaturas: ${seedSubscriptions.length + realSubscriptions.length}`);

    if (seedSubscriptions.length > 0) {
      console.log('\n💡 Para sincronizar, execute:');
      console.log('   npx tsx scripts/sync-stripe-customers.ts');
    } else {
      console.log('\n🎉 Todas as assinaturas estão sincronizadas com o Stripe!');
    }

  } catch (error) {
    console.error('💥 Erro ao verificar sincronização:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
if (require.main === module) {
  checkStripeSync()
    .then(() => {
      console.log('\n✅ Verificação concluída!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro ao executar verificação:', error);
      process.exit(1);
    });
}

export { checkStripeSync };

