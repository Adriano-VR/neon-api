#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listAllFlows() {
  console.log('📋 Listando todos os fluxos...');

  try {
    const flows = await prisma.flow.findMany({
      include: {
        _count: {
          select: {
            nodes: true,
            edges: true
          }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    console.log(`\n📊 Total de fluxos: ${flows.length}`);

    flows.forEach((flow, index) => {
      console.log(`\n${index + 1}. ${flow.name} (${flow.id})`);
      console.log(`   Status: ${flow.status}`);
      console.log(`   Nodes: ${flow._count.nodes}, Edges: ${flow._count.edges}`);
      console.log(`   Criado: ${flow.createdAt.toLocaleDateString()}`);
      console.log(`   Atualizado: ${flow.updatedAt.toLocaleDateString()}`);
    });

  } catch (error) {
    console.error('❌ Erro ao listar fluxos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  listAllFlows();
}
