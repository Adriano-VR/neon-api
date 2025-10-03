#!/usr/bin/env tsx

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function changeWorkspacePlan() {
  console.log('🚀 Alterando plano do workspace "supersquad" para "Pro"...\n');

  try {
    // 1. Buscar o workspace "supersquad"
    console.log('🔍 Buscando workspace "supersquad"...');
    const workspace = await prisma.workspace.findFirst({
      where: {
        OR: [
          { name: 'supersquad' },
          { slug: 'supersquad' },
          { name: { contains: 'supersquad', mode: 'insensitive' } }
        ]
      }
    });

    if (!workspace) {
      console.log('❌ Workspace "supersquad" não encontrado!');
      console.log('📋 Workspaces disponíveis:');
      const allWorkspaces = await prisma.workspace.findMany({
        select: { id: true, name: true, slug: true }
      });
      allWorkspaces.forEach(ws => {
        console.log(`   - ${ws.name} (${ws.slug}) - ID: ${ws.id}`);
      });
      return;
    }

    console.log(`✅ Workspace encontrado: ${workspace.name} (${workspace.slug}) - ID: ${workspace.id}`);

    // 2. Buscar o produto "Pro"
    console.log('\n🔍 Buscando produto "Pro"...');
    const proProduct = await prisma.product.findFirst({
      where: {
        OR: [
          { name: 'Pro' },
          { slug: 'pro' },
          { name: { contains: 'Pro', mode: 'insensitive' } }
        ]
      },
      include: {
        prices: true
      }
    });

    if (!proProduct) {
      console.log('❌ Produto "Pro" não encontrado!');
      console.log('📋 Produtos disponíveis:');
      const allProducts = await prisma.product.findMany({
        select: { id: true, name: true, slug: true }
      });
      allProducts.forEach(product => {
        console.log(`   - ${product.name} (${product.slug}) - ID: ${product.id}`);
      });
      return;
    }

    console.log(`✅ Produto encontrado: ${proProduct.name} (${proProduct.slug}) - ID: ${proProduct.id}`);
    console.log(`📋 Preços disponíveis: ${proProduct.prices.length}`);

    // 3. Escolher o preço mensal do Pro
    const monthlyPrice = proProduct.prices.find(price => 
      price.lookupKey?.includes('monthly') || 
      price.nickname?.toLowerCase().includes('monthly')
    );

    if (!monthlyPrice) {
      console.log('❌ Preço mensal do Pro não encontrado!');
      console.log('📋 Preços disponíveis:');
      proProduct.prices.forEach(price => {
        console.log(`   - ${price.nickname} (${price.lookupKey}) - ID: ${price.id}`);
      });
      return;
    }

    console.log(`✅ Preço mensal encontrado: ${monthlyPrice.nickname} - ID: ${monthlyPrice.id}`);

    // 4. Verificar se já existe uma assinatura
    console.log('\n🔍 Verificando assinatura existente...');
    const existingSubscription = await prisma.billingSubscription.findUnique({
      where: { workspaceId: workspace.id },
      include: {
        price: {
          include: { product: true }
        }
      }
    });

    if (existingSubscription) {
      console.log(`📋 Assinatura existente: ${existingSubscription.price.product.name} (${existingSubscription.price.nickname})`);
      console.log(`🔄 Alterando para: ${proProduct.name} (${monthlyPrice.nickname})`);
    } else {
      console.log('📋 Nenhuma assinatura encontrada, criando nova...');
    }

    // 5. Criar ou atualizar a assinatura
    const now = new Date();
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const subscriptionData = {
      workspaceId: workspace.id,
      priceId: monthlyPrice.id,
      status: 'ACTIVE' as const,
      currentPeriodStart: now,
      currentPeriodEnd: nextMonth,
      cancelAtPeriodEnd: false,
    };

    let subscription;
    if (existingSubscription) {
      subscription = await prisma.billingSubscription.update({
        where: { id: existingSubscription.id },
        data: subscriptionData,
        include: {
          price: {
            include: { product: true }
          }
        }
      });
      console.log('✅ Assinatura atualizada com sucesso!');
    } else {
      subscription = await prisma.billingSubscription.create({
        data: subscriptionData,
        include: {
          price: {
            include: { product: true }
          }
        }
      });
      console.log('✅ Assinatura criada com sucesso!');
    }

    // 6. Verificar se existe BillingAccount e criar/atualizar se necessário
    console.log('\n🔍 Verificando conta de billing...');
    const existingAccount = await prisma.billingAccount.findUnique({
      where: { workspaceId: workspace.id }
    });

    if (!existingAccount) {
      await prisma.billingAccount.create({
        data: {
          workspaceId: workspace.id,
          subscriptionId: subscription.id,
          status: 'ACTIVE' as const,
        }
      });
      console.log('✅ Conta de billing criada!');
    } else {
      await prisma.billingAccount.update({
        where: { id: existingAccount.id },
        data: {
          subscriptionId: subscription.id,
          status: 'ACTIVE' as const,
        }
      });
      console.log('✅ Conta de billing atualizada!');
    }

    // 7. Resumo final
    console.log('\n🎉 Plano alterado com sucesso!');
    console.log('📋 Resumo:');
    console.log(`   Workspace: ${workspace.name} (${workspace.slug})`);
    console.log(`   Plano: ${subscription.price.product.name}`);
    console.log(`   Preço: ${subscription.price.nickname}`);
    console.log(`   Status: ${subscription.status}`);
    console.log(`   Período: ${subscription.currentPeriodStart.toLocaleDateString('pt-BR')} - ${subscription.currentPeriodEnd.toLocaleDateString('pt-BR')}`);

    // 8. Verificar limites do plano
    console.log('\n📊 Limites do plano Pro:');
    const limits = proProduct.limits as any;
    Object.entries(limits).forEach(([key, value]) => {
      const displayValue = value === -1 ? 'Ilimitado' : value;
      console.log(`   ${key}: ${displayValue}`);
    });

  } catch (error) {
    console.error('❌ Erro ao alterar plano:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  changeWorkspacePlan().catch(console.error);
}

export { changeWorkspacePlan };
