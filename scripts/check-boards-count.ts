#!/usr/bin/env tsx

/**
 * 📊 Script para verificar contagem de projects nos workspaces
 * Atualizado para usar projects em vez de boards
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkProjectsCount() {
  try {
    console.log('🔍 Verificando contagem de projects nos workspaces...\n');

    const workspaces = await prisma.workspace.findMany({
      include: {
        _count: {
          select: {
                            projects: true,
          },
        },
      },
    });

    console.log(`📊 Total de workspaces: ${workspaces.length}`);
    console.log(`📊 Total de projects: ${workspaces.reduce((acc, ws) => acc + ws._count.projects, 0)}`);

    console.log('\n📋 Detalhes por workspace:');
    workspaces.forEach((workspace) => {
      console.log(`   ${workspace.name}:`);
      console.log(`   Projects: ${workspace._count.projects}`);
    });

  } catch (error) {
    console.error('❌ Erro ao verificar contagem de projects:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkProjectsCount();
