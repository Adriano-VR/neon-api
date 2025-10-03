/**
 * Script para sincronizar produtos e preços com o Stripe
 * Execute: npx ts-node scripts/sync-stripe-products.ts
 */

import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import { StripeClient } from './src/stripe';

// Carregar variáveis de ambiente
dotenv.config();

const prisma = new PrismaClient();
const configService = new ConfigService();

const stripeKey = process.env.STRIPE_SECRET_KEY;
if (!stripeKey) {
  console.error('❌ STRIPE_SECRET_KEY não encontrada no .env');
  process.exit(1);
}

const stripe = new StripeClient().getClient();

async function syncStripeProducts() {
  console.log('🔄 Iniciando sincronização de produtos com Stripe...');

  try {
    // 1. Buscar todos os produtos do banco que precisam de sincronização
    const products = await prisma.product.findMany({
      where: {
        active: true,
        OR: [
          { stripeProductId: null },
          { stripeProductId: { contains: '_seed_' } },
          { stripeProductId: { startsWith: 'prod_Stg' } }, // IDs específicos que vimos
        ],
      },
      include: {
        prices: {
          where: { active: true },
        },
      },
    });

    console.log(`📦 Encontrados ${products.length} produtos para sincronizar`);

    for (const product of products) {
      console.log(`\n🛍️ Processando produto: ${product.name}`);

      // 2. Criar produto no Stripe
      const stripeProduct = await stripe.products.create({
        name: product.name,
        description: product.description || `Plano ${product.name} - SuperSquad`,
        metadata: {
          productId: product.id,
          createdBy: 'sync-script',
        },
      });

      console.log(`✅ Produto criado no Stripe: ${stripeProduct.id}`);

      // 3. Atualizar produto no banco
      await prisma.product.update({
        where: { id: product.id },
        data: {
          stripeProductId: stripeProduct.id,
        },
      });

      // 4. Processar preços do produto
      for (const price of product.prices) {
        console.log(`  💰 Processando preço: ${price.nickname || price.id}`);

        try {
          // Preparar dados de recorrência
          let recurringData: any = undefined;
          if (price.recurring && typeof price.recurring === 'object') {
            recurringData = {
              interval: (price.recurring as any).interval || 'month',
              interval_count: (price.recurring as any).interval_count || 1,
            };
          }

          // Criar preço no Stripe
          const createParams: any = {
            unit_amount: price.unitAmount,
            currency: price.currency.toLowerCase(),
            product: stripeProduct.id,
            nickname: price.nickname || `${product.name} - ${recurringData?.interval || 'one-time'}`,
            metadata: {
              priceId: price.id,
              productId: product.id,
            },
          };

          // Adicionar recurring apenas se existir
          if (recurringData) {
            createParams.recurring = recurringData;
          }

          const stripePrice = await stripe.prices.create(createParams);

          console.log(`  ✅ Preço criado no Stripe: ${stripePrice.id}`);

          // Atualizar preço no banco
          await prisma.price.update({
            where: { id: price.id },
            data: {
              stripePriceId: stripePrice.id,
            },
          });

          console.log(`  ✅ Preço atualizado no banco: ${price.id}`);

        } catch (priceError) {
          console.error(`  ❌ Erro ao criar preço ${price.id}:`, priceError.message);
        }
      }

      console.log(`✅ Produto ${product.name} sincronizado com sucesso!`);
    }

    // 5. Verificar produtos órfãos no Stripe (opcional)
    console.log('\n🔍 Verificando produtos no Stripe...');
    const stripeProducts = await stripe.products.list({ active: true });
    console.log(`📊 Total de produtos ativos no Stripe: ${stripeProducts.data.length}`);

    console.log('\n🎉 Sincronização concluída com sucesso!');
    console.log('📝 Agora todos os produtos têm IDs reais do Stripe.');

  } catch (error) {
    console.error('❌ Erro durante sincronização:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Função para listar produtos atuais
async function listCurrentProducts() {
  console.log('📋 Produtos atuais no banco:');

  const products = await prisma.product.findMany({
    where: { active: true },
    include: {
      prices: { where: { active: true } },
    },
  });

  products.forEach(product => {
    console.log(`\n🛍️ ${product.name}`);
    console.log(`   ID: ${product.id}`);
    console.log(`   Stripe ID: ${product.stripeProductId || 'NÃO CONFIGURADO'}`);
    console.log(`   Preços: ${product.prices.length}`);

    product.prices.forEach(price => {
      console.log(`     💰 ${price.nickname || price.id}: R$ ${price.unitAmount / 100} (Stripe: ${price.stripePriceId || 'NÃO CONFIGURADO'})`);
    });
  });
}

// Função principal
async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--list')) {
    await listCurrentProducts();
  } else {
    await syncStripeProducts();
  }
}

// Executar se este arquivo for executado diretamente
if (require.main === module) {
  main().catch(console.error);
}

export { listCurrentProducts, syncStripeProducts };

