#!/usr/bin/env tsx

import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function setupBilling() {
  console.log('🚀 Configurando sistema de billing do Supersquad...\n');

  try {
    // 1. 🔄 GERAR MIGRAÇÃO
    console.log('🔄 Gerando migração do banco de dados...');
    try {
      execSync('npm run prisma migrate dev -- --name add_billing_system', {
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      console.log('✅ Migração gerada com sucesso!\n');
    } catch (error) {
      console.log('⚠️ Migração já existe ou erro na geração\n');
    }

    // 2. 🗄️ APLICAR MIGRAÇÕES
    console.log('🗄️ Aplicando migrações...');
    try {
      execSync('npm run prisma migrate deploy', {
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      console.log('✅ Migrações aplicadas com sucesso!\n');
    } catch (error) {
      console.log('⚠️ Erro ao aplicar migrações\n');
    }

    // 3. 🔄 GERAR CLIENTE PRISMA
    console.log('🔄 Gerando cliente Prisma...');
    try {
      execSync('npm run prisma generate', {
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      console.log('✅ Cliente Prisma gerado com sucesso!\n');
    } catch (error) {
      console.log('⚠️ Erro ao gerar cliente Prisma\n');
    }

    // 4. 🌱 EXECUTAR SEED DE PRODUTOS E PREÇOS
    console.log('🌱 Executando seed de produtos e preços...');
    try {
      // Importar e executar o seed
      const { execSync } = require('child_process');
      execSync('npx tsx prisma/seeds/basic/plans.ts', {
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      console.log('✅ Seed de produtos e preços executado com sucesso!\n');
    } catch (error) {
      console.log('⚠️ Erro ao executar seed de produtos e preços\n');
    }

    // 5. 📊 VERIFICAR CONFIGURAÇÃO
    console.log('📊 Verificando configuração...');
    const plans = await prisma.billingPlan.findMany();
    const addons = await prisma.billingAddon.findMany();

    console.log(`✅ ${plans.length} planos configurados`);
    console.log(`✅ ${addons.length} addons configurados`);

    // 6. 🔧 CONFIGURAÇÕES NECESSÁRIAS
    console.log('\n🔧 Configurações necessárias no .env:');
    console.log('STRIPE_SECRET_KEY=sk_test_...');
    console.log('STRIPE_WEBHOOK_SECRET=whsec_...');
    console.log('STRIPE_PUBLISHABLE_KEY=pk_test_...');

    console.log('\n🎯 Próximos passos:');
    console.log('1. Configure as variáveis do Stripe no .env');
    console.log('2. Configure o webhook do Stripe para: /billing/webhooks/stripe');
    console.log('3. Teste a criação de uma assinatura');
    console.log('4. Configure o marketplace se necessário');

    console.log('\n🎉 Sistema de billing configurado com sucesso!');

  } catch (error) {
    console.error('❌ Erro na configuração:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  setupBilling();
}

export { setupBilling };
