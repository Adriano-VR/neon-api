#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedBilling = async (workspaceId: string, profile: any) => {
  console.log(`💳 Criando assinatura para ${profile.name}...`);

  // Escolher um plano baseado no usuário
  const planSlug =
    profile.username === 'pedro-silva'
      ? 'pro'
      : profile.username === 'maria-santos'
        ? 'plus'
        : 'free';

  // Buscar o produto e preço correspondente
  const product = await prisma.product.findUnique({
    where: { slug: planSlug },
    include: { prices: true },
  });

  if (product && product.prices.length > 0) {
    const selectedPrice = product.prices[0]; // Usar o primeiro preço disponível

    // Criar assinatura
    const currentDate = new Date();
    const nextMonth = new Date(currentDate);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const subscription = await prisma.billingSubscription.upsert({
      where: { workspaceId: workspaceId },
      update: {},
      create: {
        workspaceId: workspaceId,
        priceId: selectedPrice.id,
        stripeSubscriptionId: `sub_seed_${workspaceId}`,
        stripeCustomerId: `cus_seed_${profile.id}`,
        status: 'ACTIVE' as const,
        currentPeriodStart: currentDate,
        currentPeriodEnd: nextMonth,
        cancelAtPeriodEnd: false,
        metadata: {
          seedUser: profile.username,
          planType: planSlug,
        },
      },
    });

    // Criar conta de billing
    await prisma.billingAccount.upsert({
      where: { workspaceId: workspaceId },
      update: {},
      create: {
        workspaceId: workspaceId,
        subscriptionId: subscription.id,
        defaultPayment: 'card',
        status: 'ACTIVE' as const,
        metadata: {
          seedUser: profile.username,
          paymentMethod: 'credit_card',
        },
      },
    });

    // Criar status do serviço
    await prisma.serviceStatus.upsert({
      where: { workspaceId: workspaceId },
      update: {},
      create: {
        workspaceId: workspaceId,
        subscriptionStatus: 'ACTIVE' as const,
        billingStatus: 'ACTIVE' as const,
        isSuspended: false,
        lastPaymentDate: currentDate,
        nextPaymentDate: nextMonth,
        metadata: {
          seedUser: profile.username,
          planName: product.name,
        },
      },
    });

    // Criar fatura de exemplo
    const invoice = await prisma.billingInvoice.create({
      data: {
        subscriptionId: subscription.id,
        stripeInvoiceId: `inv_seed_${workspaceId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        amountDue: selectedPrice.unitAmount, // Já está em centavos
        amountPaid: selectedPrice.unitAmount,
        currency: selectedPrice.currency,
        status: 'PAID' as const,
        billingReason: 'subscription_create',
        paymentStatus: 'SUCCEEDED' as const,
        dueDate: currentDate,
        paidAt: currentDate,
        metadata: {
          seedUser: profile.username,
          planName: product.name,
        },
      },
    });

    // Criar transação de exemplo
    await prisma.billingTransaction.create({
      data: {
        invoiceId: invoice.id,
        type: 'CHARGE' as const,
        amount: selectedPrice.unitAmount / 100, // Converter de centavos para reais
        currency: selectedPrice.currency,
        status: 'SUCCEEDED' as const,
        metadata: {
          seedUser: profile.username,
          planName: product.name,
        },
      },
    });

    console.log(
      `✅ Assinatura criada: ${product.name} (R$ ${(selectedPrice.unitAmount / 100).toFixed(2)})`,
    );
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
