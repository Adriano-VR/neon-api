#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedSupersquadAgents } from '../prisma/seeds/basic/agents';

const prisma = new PrismaClient();

async function seedBasicAgents() {
  console.log('🤖 [Basic Agents Seed] Iniciando atualização dos agentes...\n');

  try {
    // Busca o workspace Supersquad
    const supersquadWorkspace = await prisma.workspace.findFirst({
      where: { name: 'Supersquad' },
      include: { 
        members: {
          include: {
            profile: true
          }
        },
        createdBy: true
      }
    });

    if (!supersquadWorkspace) {
      console.error('❌ Workspace Supersquad não encontrado!');
      console.log('💡 Execute primeiro o seed básico completo.');
      process.exit(1);
    }

    const createdById = supersquadWorkspace.createdById || supersquadWorkspace.members[0]?.profileId;
    if (!createdById) {
      console.error('❌ Nenhum usuário encontrado no workspace Supersquad!');
      process.exit(1);
    }

    console.log(`🏢 Workspace encontrado: ${supersquadWorkspace.name}`);
    console.log(`👤 Usuário criador: ${supersquadWorkspace.createdBy?.name || supersquadWorkspace.members[0]?.profile.name}`);

    // Executa o seed dos agentes Supersquad
    await seedSupersquadAgents(supersquadWorkspace.id, createdById);

    console.log('\n✅ Agentes basic atualizados com sucesso! 🎉');

  } catch (error) {
    console.error('❌ Erro durante a atualização dos agentes:');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executa o seed
if (require.main === module) {
  seedBasicAgents().catch(console.error);
}

export { seedBasicAgents };
