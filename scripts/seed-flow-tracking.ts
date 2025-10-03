#!/usr/bin/env ts-node

/**
 * 🎯 Script para executar seeds de Flow Tracking
 * 
 * Este script executa os seeds básicos de flow e depois adiciona
 * exemplos de execuções com tracking para demonstrar o sistema.
 */

import { PrismaClient } from '@prisma/client';
import { seedSalesFlow } from '../prisma/seeds/basic/sales-flow';
import { seedFlowTrackingExamples } from '../prisma/seeds/basic/flow-tracking-examples';

const prisma = new PrismaClient();

async function main() {
  console.log('🎯 Executando seed completo de Flow Tracking...\n');

  try {
    // 1. Executar seed básico de flow (se necessário)
    console.log('1️⃣ Verificando e criando flow básico...');
    await seedSalesFlow();
    
    // 2. Executar seed de exemplos de tracking
    console.log('\n2️⃣ Criando exemplos de tracking...');
    await seedFlowTrackingExamples();
    
    console.log('\n🎉 Seed completo de Flow Tracking concluído!');
    console.log('\n💡 Próximos passos:');
    console.log('   • Execute: npm run flow:example');
    console.log('   • Teste as APIs de analytics');
    console.log('   • Explore o dashboard de flows\n');
    
  } catch (error) {
    console.error('❌ Erro durante o seed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch(console.error);
}
