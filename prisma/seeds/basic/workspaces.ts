#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedWorkspaces = async (profiles: any[]) => {
  console.log('🏢 Criando workspaces...');
  const createdWorkspaces: any[] = [];

  // 1. Criar workspaces individuais para cada usuário
  for (const profile of profiles) {
    console.log(`🔄 Criando workspace individual para ${profile.name}...`);

    const individualWorkspace = await prisma.workspace.upsert({
      where: { slug: `workspace-${profile.username}` },
      update: {},
      create: {
        name: `Workspace do ${profile.name.split(' ')[0]}`,
        description: `Workspace pessoal do ${profile.name}`,
        slug: `workspace-${profile.username}`,
        is_default: false,
        settings: {
          theme: profile.settings?.theme || 'light',
          features: ['basic', 'testing'],
        },
        createdById: profile.id,
      },
    });

    // Criar vínculo de workspace individual
    await prisma.workspaceMember.upsert({
      where: {
        profileId_workspaceId: {
          profileId: profile.id,
          workspaceId: individualWorkspace.id,
        },
      },
      update: {},
      create: {
        profileId: profile.id,
        workspaceId: individualWorkspace.id,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });

    createdWorkspaces.push(individualWorkspace);
    console.log(`✅ Workspace individual criado: ${individualWorkspace.name}`);
  }

  // 2. Criar workspace compartilhado "Supersquad"
  console.log('🚀 Criando workspace compartilhado Supersquad...');

  const supersquadWorkspace = await prisma.workspace.upsert({
    where: { slug: 'supersquad' },
    update: {},
    create: {
      name: 'Supersquad',
      description: 'Workspace compartilhado da equipe Supersquad',
      slug: 'supersquad',
      is_default: true,
      settings: {
        theme: 'dark',
        features: ['basic', 'testing', 'collaboration', 'analytics'],
      },
      createdById: profiles[0].id, // Usar o primeiro usuário como criador
    },
  });

  // 2.1. Criar assinatura Pro para o workspace Supersquad
  console.log('💳 Criando assinatura Pro para o workspace Supersquad...');
  
  // Buscar o produto Pro e seu preço mensal
  const proProduct = await prisma.product.findFirst({
    where: { slug: 'pro' },
    include: { prices: true }
  });

  if (proProduct) {
    const monthlyPrice = proProduct.prices.find(price => 
      price.lookupKey?.includes('monthly') || 
      price.nickname?.toLowerCase().includes('monthly')
    );

    if (monthlyPrice) {
      const now = new Date();
      const nextMonth = new Date(now);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      // Criar assinatura Pro
      const subscription = await prisma.billingSubscription.upsert({
        where: { workspaceId: supersquadWorkspace.id },
        update: {
          priceId: monthlyPrice.id,
          status: 'ACTIVE',
          currentPeriodStart: now,
          currentPeriodEnd: nextMonth,
          cancelAtPeriodEnd: false,
        },
        create: {
          workspaceId: supersquadWorkspace.id,
          priceId: monthlyPrice.id,
          status: 'ACTIVE',
          currentPeriodStart: now,
          currentPeriodEnd: nextMonth,
          cancelAtPeriodEnd: false,
        },
      });

      // Criar conta de billing
      await prisma.billingAccount.upsert({
        where: { workspaceId: supersquadWorkspace.id },
        update: {
          subscriptionId: subscription.id,
          status: 'ACTIVE',
        },
        create: {
          workspaceId: supersquadWorkspace.id,
          subscriptionId: subscription.id,
          status: 'ACTIVE',
        },
      });

      console.log(`✅ Assinatura Pro criada para workspace Supersquad (${proProduct.name})`);
    } else {
      console.log('⚠️ Preço mensal do Pro não encontrado, pulando criação de assinatura');
    }
  } else {
    console.log('⚠️ Produto Pro não encontrado, pulando criação de assinatura');
  }

  // 3. Adicionar todos os usuários ao workspace Supersquad
  for (const profile of profiles) {
    await prisma.workspaceMember.upsert({
      where: {
        profileId_workspaceId: {
          profileId: profile.id,
          workspaceId: supersquadWorkspace.id,
        },
      },
      update: {},
      create: {
        profileId: profile.id,
        workspaceId: supersquadWorkspace.id,
        role: profile.role === 'ADMIN' ? 'ADMIN' : 'EDITOR',
        status: 'ACTIVE',
      },
    });

    console.log(
      `👥 ${profile.name} adicionado ao workspace Supersquad como ${
        profile.role === 'ADMIN' ? 'ADMIN' : 'EDITOR'
      }`,
    );
  }

  // 4. Definir workspace Supersquad como selecionado para todos os usuários
  for (const profile of profiles) {
    await prisma.profile.update({
      where: { id: profile.id },
      data: { workspaceSelectedId: supersquadWorkspace.id },
    });
  }

  createdWorkspaces.push(supersquadWorkspace);
  console.log(`✅ Workspace compartilhado criado: ${supersquadWorkspace.name}`);

  return createdWorkspaces;
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
