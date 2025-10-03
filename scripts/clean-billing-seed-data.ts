/**
 * Script para limpar dados de seed/mock do sistema de billing
 * Execute: npx ts-node scripts/clean-billing-seed-data.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanBillingSeedData() {
  console.log('🧹 Iniciando limpeza de dados de seed/mock do billing...');

  try {
    // 1. Limpar assinaturas com customer IDs de seed
    const subscriptionsWithSeedCustomers = await prisma.billingSubscription.findMany({
      where: {
        OR: [
          { stripeCustomerId: { contains: '_seed_' } },
          { stripeCustomerId: { startsWith: 'cus_seed_' } },
          { stripeSubscriptionId: { contains: '_seed_' } },
        ],
      },
    });

    if (subscriptionsWithSeedCustomers.length > 0) {
      console.log(`📋 Encontradas ${subscriptionsWithSeedCustomers.length} assinaturas com dados de seed`);
      
      // Remover os IDs do Stripe mas manter os registros
      for (const subscription of subscriptionsWithSeedCustomers) {
        await prisma.billingSubscription.update({
          where: { id: subscription.id },
          data: {
            stripeCustomerId: null,
            stripeSubscriptionId: null,
            status: 'INACTIVE',
          },
        });
        console.log(`✅ Limpo subscription ${subscription.id} para workspace ${subscription.workspaceId}`);
      }
    }

    // 2. Limpar preços com stripePriceId de seed
    const pricesWithSeedIds = await prisma.price.findMany({
      where: {
        OR: [
          { stripePriceId: { contains: '_seed_' } },
          { stripePriceId: { startsWith: 'price_seed_' } },
          // IDs específicos que vimos nos logs
          { stripePriceId: 'price_plus_monthly' },
          { stripePriceId: 'price_pro_monthly' },
          { stripePriceId: 'price_pro_annual' },
          { stripePriceId: 'price_starter' },
          { stripePriceId: 'price_pro' },
          { stripePriceId: 'price_enterprise' },
          // Preços que começam com 'price_' mas não são IDs reais do Stripe (que começam com 'price_1')
          { 
            AND: [
              { stripePriceId: { startsWith: 'price_' } },
              { stripePriceId: { not: { startsWith: 'price_1' } } },
            ],
          },
        ],
      },
    });

    if (pricesWithSeedIds.length > 0) {
      console.log(`💰 Encontrados ${pricesWithSeedIds.length} preços com IDs de seed`);
      
      for (const price of pricesWithSeedIds) {
        await prisma.price.update({
          where: { id: price.id },
          data: {
            stripePriceId: null,
          },
        });
        console.log(`✅ Limpo stripePriceId do price ${price.id} (${price.nickname || 'sem nome'})`);
      }
    }

    // 3. Limpar produtos com stripeProductId de seed
    const productsWithSeedIds = await prisma.product.findMany({
      where: {
        OR: [
          { stripeProductId: { contains: '_seed_' } },
          { stripeProductId: { startsWith: 'prod_seed_' } },
        ],
      },
    });

    if (productsWithSeedIds.length > 0) {
      console.log(`🛍️ Encontrados ${productsWithSeedIds.length} produtos com IDs de seed`);
      
      for (const product of productsWithSeedIds) {
        await prisma.product.update({
          where: { id: product.id },
          data: {
            stripeProductId: null,
          },
        });
        console.log(`✅ Limpo stripeProductId do product ${product.id} (${product.name})`);
      }
    }

    console.log('🎉 Limpeza concluída com sucesso!');
    console.log('📝 Os dados de billing agora estão prontos para serem configurados com IDs reais do Stripe.');

  } catch (error) {
    console.error('❌ Erro durante a limpeza:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se este arquivo for executado diretamente
if (require.main === module) {
  cleanBillingSeedData();
}

export { cleanBillingSeedData };
