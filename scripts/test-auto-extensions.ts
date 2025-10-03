#!/usr/bin/env tsx

/**
 * Script de Teste: Auto Extensions
 * 
 * Este script testa a funcionalidade automática de criação de extensões
 * simulando um banco sem as extensões necessárias.
 */

import { PrismaClient } from '@prisma/client';

async function testAutoExtensions() {
  console.log('🧪 Testando funcionalidade automática de extensões...\n');

  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    });

    // Verificar extensões atuais
    console.log('📊 Verificando extensões atuais...');
    
    const pgcryptoResult = await prisma.$queryRaw`
      SELECT * FROM pg_extension WHERE extname = 'pgcrypto';
    `;
    
    const vectorResult = await prisma.$queryRaw`
      SELECT * FROM pg_extension WHERE extname = 'vector';
    `;

    console.log(`📋 pgcrypto: ${(pgcryptoResult as any[]).length > 0 ? '✅ Instalada' : '❌ Não instalada'}`);
    console.log(`📋 vector: ${(vectorResult as any[]).length > 0 ? '✅ Instalada' : '❌ Não instalada'}`);

    // Simular criação automática (como no script de migração)
    if ((pgcryptoResult as any[]).length === 0 || (vectorResult as any[]).length === 0) {
      console.log('\n🔧 Configurando extensões automaticamente...');
      
      try {
        if ((pgcryptoResult as any[]).length === 0) {
          console.log('📦 Criando extensão pgcrypto...');
          await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`;
          console.log('✅ Extensão pgcrypto criada com sucesso!');
        }
        
        if ((vectorResult as any[]).length === 0) {
          console.log('📦 Criando extensão vector...');
          await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS "vector";`;
          console.log('✅ Extensão vector criada com sucesso!');
        }
        
        // Verificar novamente após criar
        console.log('\n🔍 Verificando extensões após criação...');
        
        const newPgcryptoResult = await prisma.$queryRaw`
          SELECT * FROM pg_extension WHERE extname = 'pgcrypto';
        `;
        
        const newVectorResult = await prisma.$queryRaw`
          SELECT * FROM pg_extension WHERE extname = 'vector';
        `;

        console.log(`📋 pgcrypto: ${(newPgcryptoResult as any[]).length > 0 ? '✅ Instalada' : '❌ Não instalada'}`);
        console.log(`📋 vector: ${(newVectorResult as any[]).length > 0 ? '✅ Instalada' : '❌ Não instalada'}`);
        
        // Testar função gen_random_uuid()
        console.log('\n🧪 Testando função gen_random_uuid()...');
        const uuidTest = await prisma.$queryRaw`
          SELECT gen_random_uuid() as test_uuid;
        `;
        console.log(`✅ UUID gerado: ${(uuidTest as any[])[0].test_uuid}`);
        
        console.log('\n🎉 Todas as extensões configuradas e funcionando!');
        
      } catch (error) {
        console.error(`❌ Erro ao criar extensões: ${error.message}`);
        return false;
      }
    } else {
      console.log('\n✅ Todas as extensões já estão instaladas!');
      
      // Testar função gen_random_uuid()
      console.log('🧪 Testando função gen_random_uuid()...');
      const uuidTest = await prisma.$queryRaw`
        SELECT gen_random_uuid() as test_uuid;
      `;
      console.log(`✅ UUID gerado: ${(uuidTest as any[])[0].test_uuid}`);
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
  testAutoExtensions().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}

export { testAutoExtensions };


