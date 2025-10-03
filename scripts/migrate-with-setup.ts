#!/usr/bin/env tsx

/**
 * 🚀 Script de migração com setup automático
 * 
 * Este script sempre executa o setup do banco antes das migrações,
 * garantindo que todas as extensões estejam habilitadas.
 */

import { execSync } from 'child_process';
import { setupDatabase } from './setup-database';

async function migrateWithSetup() {
  console.log('🚀 Iniciando migração com setup automático...');
  
  try {
    // 1. Executar setup do banco
    console.log('📋 Passo 1: Configurando banco de dados...');
    await setupDatabase();
    
    // 2. Executar migrações
    console.log('📋 Passo 2: Executando migrações...');
    execSync('pnpm prisma migrate deploy', { 
      stdio: 'inherit',
      cwd: process.cwd()
    });
    
    console.log('✅ Migração concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro durante migração:', error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  migrateWithSetup();
}

export { migrateWithSetup };
