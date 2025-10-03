#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';
import { StripeClient } from './src/stripe';

const prisma = new PrismaClient();

// Inicializar Stripe
const stripe = new StripeClient().getClient();

async function syncStripeCustomers() {
  console.log('🔄 Iniciando sincronização de clientes com o Stripe...\n');

  try {
    // 1. Buscar todas as assinaturas com IDs de seed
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
            members: {
              include: {
                profile: true,
              },
            },
          },
        },
        price: {
          include: {
            product: true,
          },
        },
      },
    });

    console.log(`📋 Encontradas ${seedSubscriptions.length} assinaturas com dados de seed`);

    if (seedSubscriptions.length === 0) {
      console.log('✅ Nenhuma assinatura com dados de seed encontrada. Sincronização concluída!');
      return;
    }

    // 2. Processar cada assinatura
    for (const subscription of seedSubscriptions) {
      console.log(`\n🔄 Processando workspace: ${subscription.workspace.name}`);

      try {
        // 3. Criar customer real no Stripe
        const customerEmail = subscription.workspace.createdBy?.email ||
          subscription.workspace.members[0]?.profile.email ||
          'workspace@supersquad.com';

        const customerName = subscription.workspace.name ||
          subscription.workspace.createdBy?.name ||
          'Workspace Supersquad';

        console.log(`👤 Criando customer no Stripe para: ${customerEmail}`);

        const stripeCustomer = await stripe.customers.create({
          email: customerEmail,
          name: customerName,
          metadata: {
            workspaceId: subscription.workspaceId,
            workspaceSlug: subscription.workspace.slug,
            seedUser: (subscription.metadata as any)?.seedUser || 'unknown',
          },
        });

        console.log(`✅ Customer criado no Stripe: ${stripeCustomer.id}`);

        // 4. Verificar se o produto/preço existe no Stripe
        const product = subscription.price.product;
        const price = subscription.price;

        let stripeProductId = (product.metadata as any)?.stripeProductId;
        let stripePriceId = (price.metadata as any)?.stripePriceId;

        // Criar produto no Stripe se não existir
        if (!stripeProductId) {
          console.log(`📦 Criando produto no Stripe: ${product.name}`);

          const stripeProduct = await stripe.products.create({
            name: product.name,
            description: product.description,
            metadata: {
              productId: product.id,
              slug: product.slug,
            },
          });

          stripeProductId = stripeProduct.id;

          // Atualizar produto no banco
          await prisma.product.update({
            where: { id: product.id },
            data: {
              metadata: {
                ...product.metadata,
                stripeProductId: stripeProduct.id,
              },
            },
          });

          console.log(`✅ Produto criado no Stripe: ${stripeProduct.id}`);
        }

        // Criar preço no Stripe se não existir
        if (!stripePriceId) {
          console.log(`💰 Criando preço no Stripe para: ${product.name}`);

          const stripePrice = await stripe.prices.create({
            unit_amount: price.unitAmount,
            currency: price.currency.toLowerCase(),
            recurring: price.recurring as any,
            product: stripeProductId,
            metadata: {
              priceId: price.id,
              productId: product.id,
            },
          });

          stripePriceId = stripePrice.id;

          // Atualizar preço no banco
          await prisma.price.update({
            where: { id: price.id },
            data: {
              metadata: {
                ...price.metadata,
                stripePriceId: stripePrice.id,
              },
            },
          });

          console.log(`✅ Preço criado no Stripe: ${stripePrice.id}`);
        }

        // 5. Criar assinatura real no Stripe
        console.log(`💳 Criando assinatura no Stripe...`);

        const stripeSubscription = await stripe.subscriptions.create({
          customer: stripeCustomer.id,
          items: [{ price: stripePriceId }],
          trial_period_days: (price.recurring as any)?.trial_period_days || undefined,
          metadata: {
            workspaceId: subscription.workspaceId,
            priceId: price.id,
            productId: product.id,
            seedUser: (subscription.metadata as any)?.seedUser || 'unknown',
          },
        });

        console.log(`✅ Assinatura criada no Stripe: ${stripeSubscription.id}`);

        // 6. Atualizar assinatura no banco com IDs reais
        await prisma.billingSubscription.update({
          where: { id: subscription.id },
          data: {
            stripeCustomerId: stripeCustomer.id,
            stripeSubscriptionId: stripeSubscription.id,
            status: 'ACTIVE',
            currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
            currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
            cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
            metadata: {
              ...subscription.metadata,
              syncedAt: new Date().toISOString(),
              stripeCustomerId: stripeCustomer.id,
              stripeSubscriptionId: stripeSubscription.id,
            },
          },
        });

        console.log(`✅ Assinatura atualizada no banco com IDs reais do Stripe`);

      } catch (error) {
        console.error(`❌ Erro ao processar workspace ${subscription.workspace.name}:`, error);

        // Continuar com o próximo workspace mesmo se houver erro
        continue;
      }
    }

    console.log('\n🎉 Sincronização concluída com sucesso!');
    console.log(`✅ ${seedSubscriptions.length} assinaturas processadas`);

  } catch (error) {
    console.error('💥 Erro durante a sincronização:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
if (require.main === module) {
  syncStripeCustomers()
    .then(() => {
      console.log('✅ Script executado com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro ao executar script:', error);
      process.exit(1);
    });
}

export { syncStripeCustomers };

