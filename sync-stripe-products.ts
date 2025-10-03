import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';
import { StripeClient } from './src/stripe';

const prisma = new PrismaClient();
const stripe = new StripeClient().getClient();

interface PlanData {
  name: string;
  slug: string;
  description: string;
  prices: {
    nickname: string;
    currency: string;
    unitAmount: number;
    interval: 'month' | 'year';
    type: 'RECURRING';
  }[];
}

const plansData: PlanData[] = [
  {
    name: 'Free',
    slug: 'free',
    description: 'Plano gratuito com funcionalidades básicas',
    prices: [
      {
        nickname: 'Free Monthly',
        currency: 'usd',
        unitAmount: 0,
        interval: 'month',
        type: 'RECURRING',
      },
      {
        nickname: 'Free Annual',
        currency: 'usd',
        unitAmount: 0,
        interval: 'year',
        type: 'RECURRING',
      },
    ],
  },
  {
    name: 'Plus',
    slug: 'plus',
    description: 'Plano Plus com mais funcionalidades',
    prices: [
      {
        nickname: 'Plus Monthly',
        currency: 'usd',
        unitAmount: 1000, // $10.00
        interval: 'month',
        type: 'RECURRING',
      },
      {
        nickname: 'Plus Annual',
        currency: 'usd',
        unitAmount: 10000, // $100.00
        interval: 'year',
        type: 'RECURRING',
      },
    ],
  },
  {
    name: 'Plus+',
    slug: 'plus-plus',
    description: 'Plano Plus+ com funcionalidades avançadas',
    prices: [
      {
        nickname: 'Plus+ Monthly',
        currency: 'usd',
        unitAmount: 6000, // $60.00
        interval: 'month',
        type: 'RECURRING',
      },
      {
        nickname: 'Plus+ Annual',
        currency: 'usd',
        unitAmount: 60000, // $600.00
        interval: 'year',
        type: 'RECURRING',
      },
    ],
  },
  {
    name: 'Pro',
    slug: 'pro',
    description: 'Plano Pro com todas as funcionalidades',
    prices: [
      {
        nickname: 'Pro Monthly',
        currency: 'usd',
        unitAmount: 20000, // $200.00
        interval: 'month',
        type: 'RECURRING',
      },
      {
        nickname: 'Pro Annual',
        currency: 'usd',
        unitAmount: 200000, // $2000.00
        interval: 'year',
        type: 'RECURRING',
      },
    ],
  },
];

async function syncStripeProducts() {
  console.log('🔄 Iniciando sincronização com Stripe...\n');

  const syncResults: Array<{
    productName: string;
    stripeProductId: string;
    prices: Array<{
      nickname: string;
      stripePriceId: string;
      unitAmount: number;
    }>;
  }> = [];

  for (const planData of plansData) {
    console.log(`📦 Processando produto: ${planData.name}`);

    // 1. Criar/verificar produto no Stripe
    let stripeProduct: Stripe.Product;

    try {
      // Tentar encontrar produto existente por nome
      const existingProducts = await stripe.products.list({
        limit: 100,
      });

      const existingProduct = existingProducts.data.find(
        p => p.name.toLowerCase() === planData.name.toLowerCase()
      );

      if (existingProduct) {
        console.log(`   ✅ Produto já existe no Stripe: ${existingProduct.id}`);

        // Verificar se produto está ativo, se não, ativar
        if (!existingProduct.active) {
          console.log(`   🔄 Ativando produto inativo...`);
          stripeProduct = await stripe.products.update(existingProduct.id, {
            active: true,
          });
          console.log(`   ✅ Produto ativado: ${existingProduct.id}`);
        } else {
          stripeProduct = existingProduct;
        }
      } else {
        console.log(`   🆕 Criando novo produto no Stripe...`);
        stripeProduct = await stripe.products.create({
          name: planData.name,
          description: planData.description,
          active: true,
          metadata: {
            slug: planData.slug,
            source: 'supersquad-seed',
          },
        });
        console.log(`   ✅ Produto criado: ${stripeProduct.id}`);
      }
    } catch (error) {
      console.error(`   ❌ Erro ao processar produto ${planData.name}:`, error);
      continue;
    }

    // 2. Criar/verificar preços no Stripe
    const productPrices: Array<{
      nickname: string;
      stripePriceId: string;
      unitAmount: number;
    }> = [];

    for (const priceData of planData.prices) {
      console.log(`   💰 Processando preço: ${priceData.nickname}`);

      try {
        // Tentar encontrar preço existente
        const existingPrices = await stripe.prices.list({
          product: stripeProduct.id,
          limit: 100,
        });

        const existingPrice = existingPrices.data.find(p =>
          p.nickname === priceData.nickname ||
          (p.unit_amount === priceData.unitAmount &&
            p.recurring?.interval === priceData.interval)
        );

        let stripePrice: Stripe.Price;

        if (existingPrice) {
          console.log(`     ✅ Preço já existe: ${existingPrice.id}`);
          stripePrice = existingPrice;
        } else {
          console.log(`     🆕 Criando novo preço...`);
          stripePrice = await stripe.prices.create({
            product: stripeProduct.id,
            unit_amount: priceData.unitAmount,
            currency: priceData.currency,
            nickname: priceData.nickname,
            active: true,
            recurring: {
              interval: priceData.interval,
            },
            metadata: {
              source: 'supersquad-seed',
            },
          });
          console.log(`     ✅ Preço criado: ${stripePrice.id}`);
        }

        productPrices.push({
          nickname: priceData.nickname,
          stripePriceId: stripePrice.id,
          unitAmount: priceData.unitAmount,
        });

      } catch (error) {
        console.error(`     ❌ Erro ao processar preço ${priceData.nickname}:`, error);
      }
    }

    syncResults.push({
      productName: planData.name,
      stripeProductId: stripeProduct.id,
      prices: productPrices,
    });

    console.log(`   ✅ Produto ${planData.name} sincronizado com ${productPrices.length} preços\n`);
  }

  // 3. Atualizar banco de dados com IDs reais
  console.log('💾 Atualizando banco de dados com IDs reais...\n');

  for (const result of syncResults) {
    console.log(`📝 Atualizando produto: ${result.productName}`);

    // Encontrar produto local
    const localProduct = await prisma.product.findFirst({
      where: {
        name: {
          equals: result.productName,
          mode: 'insensitive',
        },
      },
      include: { prices: true },
    });

    if (!localProduct) {
      console.log(`   ⚠️ Produto local não encontrado: ${result.productName}`);
      continue;
    }

    // Atualizar produto com ID real do Stripe
    await prisma.product.update({
      where: { id: localProduct.id },
      data: { stripeProductId: result.stripeProductId },
    });

    console.log(`   ✅ Produto atualizado com Stripe ID: ${result.stripeProductId}`);

    // Atualizar preços com IDs reais do Stripe
    for (const priceResult of result.prices) {
      const localPrice = localProduct.prices.find(p =>
        p.nickname === priceResult.nickname ||
        p.unitAmount === priceResult.unitAmount
      );

      if (localPrice) {
        // Só atualizar se o stripePriceId for diferente
        if (localPrice.stripePriceId !== priceResult.stripePriceId) {
          await prisma.price.update({
            where: { id: localPrice.id },
            data: { stripePriceId: priceResult.stripePriceId },
          });
          console.log(`     ✅ Preço "${priceResult.nickname}" atualizado: ${priceResult.stripePriceId}`);
        } else {
          console.log(`     ✅ Preço "${priceResult.nickname}" já sincronizado: ${priceResult.stripePriceId}`);
        }
      } else {
        console.log(`     ⚠️ Preço local não encontrado: ${priceResult.nickname}`);
      }
    }

    console.log('');
  }

  // 4. Resumo final
  console.log('📊 Resumo da Sincronização:');
  console.log(`   ✅ ${syncResults.length} produtos sincronizados`);

  const totalPrices = syncResults.reduce((acc, r) => acc + r.prices.length, 0);
  console.log(`   ✅ ${totalPrices} preços sincronizados`);

  console.log('\n🎉 Sincronização concluída com sucesso!');

  return syncResults;
}

// Executar se chamado diretamente
if (require.main === module) {
  syncStripeProducts()
    .then(() => {
      console.log('\n✅ Sincronização finalizada');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Erro na sincronização:', error);
      process.exit(1);
    })
    .finally(() => {
      prisma.$disconnect();
    });
}

export { syncStripeProducts };

