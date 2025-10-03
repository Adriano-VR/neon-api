#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedUsersWithWorkspaces } from './users/seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Executando seed de usuários com workspaces...\n');
  
  try {
    const result = await seedUsersWithWorkspaces(prisma);
    
    console.log('\n🎉 Seed de usuários com workspaces concluído!');
    console.log('📊 Resultado:');
    console.log(`   👥 ${result.profiles.length} usuários criados`);
    console.log(`   🏢 ${result.workspaces.length} workspaces criados`);
    console.log(`   🤖 ${result.agents.length} agentes criados`);
    console.log(`   🔗 ${result.workspaceMemberships.length} vínculos criados`);
    
  } catch (error) {
    console.error('❌ Erro durante a execução:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

export default main;
