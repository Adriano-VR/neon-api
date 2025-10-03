import { PrismaClient } from '@prisma/client';
import { StripeClient } from '././src/stripe';

const prisma = new PrismaClient();
const stripe = new StripeClient().getClient();

async function debugBilling() {
  console.log('🔍 Verificação de sincronização com Stripe\n');

  try {
    // 1. Verificar produtos locais vs Stripe
    console.log('📦 Verificando sincronização de produtos:');
    const localProducts = await prisma.product.findMany({
      include: {
        prices: true,
      },
      orderBy: { name: 'asc' }
    });

    for (const product of localProducts) {
      console.log(`\n🏷️  ${product.name}`);
      console.log(`   Local ID: ${product.id}`);
      console.log(`   Stripe Product ID: ${product.stripeProductId || 'N/A'}`);

      // Verificar se produto existe no Stripe
      let productStatus = '❓';

      if (product.stripeProductId) {
        try {
          const stripeProduct = await stripe.products.retrieve(product.stripeProductId);
          productStatus = stripeProduct.active ? '✅' : '⚠️ (Inativo)';
          console.log(`   Status no Stripe: ${productStatus}`);
          console.log(`   Nome no Stripe: ${stripeProduct.name}`);
        } catch (error) {
          productStatus = '❌ (Não encontrado)';
          console.log(`   Status no Stripe: ${productStatus}`);
        }
      } else {
        productStatus = '❌ (Sem ID Stripe)';
        console.log(`   Status no Stripe: ${productStatus}`);
      }

      // Verificar preços
      console.log(`   Preços (${product.prices.length}):`);

      for (const price of product.prices) {
        let priceStatus = '❓';

        console.log(`     • ${price.nickname || 'Sem nome'}`);
        console.log(`       Local ID: ${price.id}`);
        console.log(`       Stripe Price ID: ${price.stripePriceId || 'N/A'}`);
        console.log(`       Valor: R$ ${(price.unitAmount / 100).toFixed(2)}`);
        console.log(`       Tipo: ${price.type}`);

        if (price.stripePriceId) {
          try {
            const stripePrice = await stripe.prices.retrieve(price.stripePriceId);
            priceStatus = stripePrice.active ? '✅' : '⚠️ (Inativo)';
            console.log(`       Status no Stripe: ${priceStatus}`);

            // Verificar se valores coincidem
            const stripeAmount = stripePrice.unit_amount || 0;
            const localAmount = price.unitAmount;
            const amountMatch = stripeAmount === localAmount;

            console.log(`       Valor no Stripe: R$ ${(stripeAmount / 100).toFixed(2)} ${amountMatch ? '✅' : '❌'}`);
            console.log(`       Tipo no Stripe: ${stripePrice.type.toUpperCase()} ${stripePrice.type.toUpperCase() === price.type ? '✅' : '❌'}`);

          } catch (error) {
            priceStatus = '❌ (Não encontrado)';
            console.log(`       Status no Stripe: ${priceStatus}`);
          }
        } else {
          priceStatus = '❌ (Sem ID Stripe)';
          console.log(`       Status no Stripe: ${priceStatus}`);
        }

        console.log('');
      }
    }

    // 2. Resumo da sincronização
    console.log('\n📊 Resumo da Sincronização:');

    const totalProducts = localProducts.length;
    const productsWithStripeId = localProducts.filter(p => p.stripeProductId).length;
    const totalPrices = localProducts.reduce((acc, p) => acc + p.prices.length, 0);
    const pricesWithStripeId = localProducts.reduce((acc, p) =>
      acc + p.prices.filter(pr => pr.stripePriceId).length, 0);

    console.log(`   Produtos locais: ${totalProducts}`);
    console.log(`   Produtos com Stripe ID: ${productsWithStripeId}/${totalProducts} ${productsWithStripeId === totalProducts ? '✅' : '❌'}`);
    console.log(`   Preços locais: ${totalPrices}`);
    console.log(`   Preços com Stripe ID: ${pricesWithStripeId}/${totalPrices} ${pricesWithStripeId === totalPrices ? '✅' : '❌'}`);

    // 3. Verificar assinaturas ativas
    console.log('\n💳 Verificando assinaturas ativas:');
    const subscriptions = await prisma.billingSubscription.findMany({
      include: {
        price: {
          include: {
            product: true,
          },
        },
        workspace: {
          select: { name: true, slug: true, id: true }
        }
      },
      where: { status: 'ACTIVE' }
    });

    for (const sub of subscriptions) {
      console.log(`\n💼 ${sub.workspace.name}:`);
      console.log(`   Plano: ${sub.price.product.name}`);
      console.log(`   Stripe Subscription ID: ${sub.stripeSubscriptionId}`);

      // Verificar se assinatura existe no Stripe
      if (sub.stripeSubscriptionId && !sub.stripeSubscriptionId.startsWith('sub_seed_')) {
        try {
          const stripeSubscription = await stripe.subscriptions.retrieve(sub.stripeSubscriptionId);
          console.log(`   Status no Stripe: ✅ ${stripeSubscription.status.toUpperCase()}`);
        } catch (error) {
          console.log(`   Status no Stripe: ❌ Não encontrada`);
        }
      } else {
        console.log(`   Status no Stripe: ⚠️ Assinatura de seed (mock)`);
      }
    }

    console.log('\n🎯 Recomendações:');
    if (productsWithStripeId < totalProducts) {
      console.log('   ❌ Alguns produtos não têm IDs do Stripe - execute sincronização');
    }
    if (pricesWithStripeId < totalPrices) {
      console.log('   ❌ Alguns preços não têm IDs do Stripe - execute sincronização');
    }
    if (productsWithStripeId === totalProducts && pricesWithStripeId === totalPrices) {
      console.log('   ✅ Todos os produtos e preços estão sincronizados com o Stripe');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar sincronização:', error);

    if (error.message?.includes('No such')) {
      console.log('\n💡 Dica: Alguns IDs não existem no Stripe. Execute a sincronização.');
    }
  }

  console.log('\n🔍 Verificação concluída');
}

debugBilling()
  .then(() => {
    console.log('\n✅ Debug finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erro no debug:', error);
    process.exit(1);
  });
