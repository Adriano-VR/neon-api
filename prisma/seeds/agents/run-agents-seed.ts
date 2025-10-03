#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedAgents } from './agents-seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🤖 [Agents Seed Runner] Iniciando execução...\n');

  try {
    // Executar seed de agentes sem workspace específico (apenas templates)
    await seedAgents(prisma);
    
    console.log('\n🎉 [Agents Seed Runner] Seed de agentes concluído com sucesso!');
  } catch (error) {
    console.error('💥 [Agents Seed Runner] Erro durante a execução:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    console.log('🔌 [Agents Seed Runner] Conexão com o banco de dados fechada');
  }
}

// Executar se for chamado diretamente
if (require.main === module) {
  main().catch(console.error);
}

export { main as runAgentsSeed };


