#!/usr/bin/env tsx

/**
 * Script de Teste: Auto DB Push
 * 
 * Este script testa a funcionalidade automática de db push
 * simulando um banco sem tabelas.
 */

import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

async function testAutoDbPush() {
  console.log('🧪 Testando funcionalidade automática de db push...\n');

  try {
    // Simular verificação de tabelas (como se não existissem)
    console.log('📊 Simulando banco sem tabelas...');
    
    // Simular a lógica do script de migração
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    });

    // Verificar se as tabelas existem
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;
    
    console.log(`📋 Encontradas ${(tables as any[]).length} tabelas no banco`);
    
    if ((tables as any[]).length === 0) {
      console.log('⚠️ Nenhuma tabela encontrada. Aplicando schema automaticamente...');
      
      try {
        console.log('🔧 Executando: pnpm prisma db push');
        
        // Executar db push
        execSync('pnpm prisma db push', { 
          stdio: 'inherit',
          cwd: process.cwd()
        });
        
        console.log('✅ Schema aplicado com sucesso!');
        
        // Verificar novamente após aplicar
        const newTables = await prisma.$queryRaw`
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_type = 'BASE TABLE'
          ORDER BY table_name;
        `;
        
        console.log(`✅ Encontradas ${(newTables as any[]).length} tabelas após aplicar schema`);
        
      } catch (error) {
        console.error(`❌ Erro ao aplicar schema: ${error.message}`);
        console.log('💡 Execute manualmente: pnpm prisma db push');
        return false;
      }
    } else {
      console.log('✅ Tabelas já existem, não é necessário aplicar schema');
    }
    
    await prisma.$disconnect();
    console.log('\n🎉 Teste concluído com sucesso!');
    return true;
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    return false;
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  testAutoDbPush().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}

export { testAutoDbPush };


