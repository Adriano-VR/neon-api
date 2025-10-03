#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createMissingWorkspaces() {
  console.log('🏢 [Create Workspaces] Criando workspaces UPS, Freespirit e MenteSegura...\n');

  try {
    // Buscar o Marco como criador
    const marco = await prisma.profile.findFirst({
      where: { username: 'marco-sulzbacher' }
    });

    if (!marco) {
      throw new Error('Marco não encontrado nos profiles');
    }

    console.log(`👤 [Create Workspaces] Marco encontrado: ${marco.name}`);

    // Buscar todos os profiles para associar aos workspaces
    const profiles = await prisma.profile.findMany();
    console.log(`👥 [Create Workspaces] ${profiles.length} profiles encontrados`);

    // 1. Criar workspace UPS
    console.log('\n📦 [Create Workspaces] Criando workspace UPS...');
    const upsWorkspace = await prisma.workspace.upsert({
      where: { slug: 'ups' },
      update: {},
      create: {
        name: 'UPS',
        description: 'Workspace UPS - Logística e Transporte',
        slug: 'ups',
        is_default: false,
        settings: {
          theme: 'dark',
          features: ['basic', 'testing', 'collaboration', 'analytics', 'enterprise'],
        },
        createdById: marco.id,
      },
    });

    // Adicionar todos os usuários ao workspace UPS
    for (const profile of profiles) {
      await prisma.workspaceMember.upsert({
        where: {
          profileId_workspaceId: {
            profileId: profile.id,
            workspaceId: upsWorkspace.id,
          },
        },
        update: {},
        create: {
          profileId: profile.id,
          workspaceId: upsWorkspace.id,
          role: profile.id === marco.id ? 'ADMIN' : 'EDITOR',
          status: 'ACTIVE',
        },
      });
    }
    console.log(`✅ [Create Workspaces] Workspace UPS criado com ${profiles.length} membros`);

    // 2. Criar workspace Freespirit
    console.log('\n🌟 [Create Workspaces] Criando workspace Freespirit...');
    const freespiritWorkspace = await prisma.workspace.upsert({
      where: { slug: 'freespirit' },
      update: {},
      create: {
        name: 'Freespirit',
        description: 'Workspace Freespirit - Liberdade e Criatividade',
        slug: 'freespirit',
        is_default: false,
        settings: {
          theme: 'light',
          features: ['basic', 'testing', 'collaboration', 'analytics'],
        },
        createdById: marco.id,
      },
    });

    // Adicionar todos os usuários ao workspace Freespirit
    for (const profile of profiles) {
      await prisma.workspaceMember.upsert({
        where: {
          profileId_workspaceId: {
            profileId: profile.id,
            workspaceId: freespiritWorkspace.id,
          },
        },
        update: {},
        create: {
          profileId: profile.id,
          workspaceId: freespiritWorkspace.id,
          role: profile.id === marco.id ? 'ADMIN' : 'EDITOR',
          status: 'ACTIVE',
        },
      });
    }
    console.log(`✅ [Create Workspaces] Workspace Freespirit criado com ${profiles.length} membros`);

    // 3. Criar workspace MenteSegura
    console.log('\n🧠 [Create Workspaces] Criando workspace MenteSegura...');
    const menteseguraWorkspace = await prisma.workspace.upsert({
      where: { slug: 'mentesegura' },
      update: {},
      create: {
        name: 'MenteSegura',
        description: 'Workspace MenteSegura - Saúde Mental e Bem-estar',
        slug: 'mentesegura',
        is_default: false,
        settings: {
          theme: 'dark',
          features: ['basic', 'testing', 'collaboration', 'analytics'],
        },
        createdById: marco.id,
      },
    });

    // Adicionar todos os usuários ao workspace MenteSegura
    for (const profile of profiles) {
      await prisma.workspaceMember.upsert({
        where: {
          profileId_workspaceId: {
            profileId: profile.id,
            workspaceId: menteseguraWorkspace.id,
          },
        },
        update: {},
        create: {
          profileId: profile.id,
          workspaceId: menteseguraWorkspace.id,
          role: profile.id === marco.id ? 'ADMIN' : 'EDITOR',
          status: 'ACTIVE',
        },
      });
    }
    console.log(`✅ [Create Workspaces] Workspace MenteSegura criado com ${profiles.length} membros`);

    console.log('\n🎉 [Create Workspaces] Todos os workspaces foram criados com sucesso!');
    console.log('\n📊 [Create Workspaces] Resumo:');
    console.log(`   📦 UPS: ${upsWorkspace.name} (${profiles.length} membros)`);
    console.log(`   🌟 Freespirit: ${freespiritWorkspace.name} (${profiles.length} membros)`);
    console.log(`   🧠 MenteSegura: ${menteseguraWorkspace.name} (${profiles.length} membros)`);
    console.log(`   👤 Criador: ${marco.name}`);

  } catch (error) {
    console.error('❌ [Create Workspaces] Erro durante a criação dos workspaces:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  createMissingWorkspaces()
    .catch((e) => {
      console.error('❌ [Create Workspaces] Erro crítico:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

export { createMissingWorkspaces };

