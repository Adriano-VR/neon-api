#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSubscriptions() {
  try {
    console.log('🔍 Verificando assinaturas no banco...\n');

    const subscriptions = await prisma.billingSubscription.findMany({
      include: {
        price: {
          include: { product: true },
        },
        workspace: {
          select: { name: true },
        },
      },
    });

    console.log(`📊 Total de assinaturas: ${subscriptions.length}\n`);

    subscriptions.forEach((sub, index) => {
      console.log(`${index + 1}. 👤 ${sub.workspace.name}:`);
      console.log(`   📋 Plano: ${sub.price?.product?.name || '❌ SEM PLANO'}`);
      console.log(`   💰 Preço: ${sub.price?.unitAmount ? `R$ ${(sub.price.unitAmount / 100).toFixed(2)}` : '❌ SEM PREÇO'}`);
      console.log(`   📊 Status: ${sub.status}`);
      console.log(`   🔗 Stripe ID: ${sub.stripeSubscriptionId || '❌ SEM STRIPE'}`);
      console.log(`   👥 Customer ID: ${sub.stripeCustomerId || '❌ SEM CUSTOMER'}`);
      console.log('');
    });

    // Verificar se há assinaturas sem plano
    const subscriptionsWithoutPlan = subscriptions.filter(sub => !sub.priceId);
    if (subscriptionsWithoutPlan.length > 0) {
      console.log('⚠️ ASSINATURAS SEM PLANO:');
      subscriptionsWithoutPlan.forEach(sub => {
        console.log(`   ❌ ${sub.workspace.name}: Sem plano vinculado`);
      });
    } else {
      console.log('✅ Todas as assinaturas têm planos vinculados!');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar assinaturas:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSubscriptions();
