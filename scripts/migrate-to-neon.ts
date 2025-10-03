#!/usr/bin/env tsx

/**
 * Script de Migração: Supabase → Neon
 * 
 * Este script automatiza a migração do Supabase para o Neon,
 * incluindo verificação de extensões e validação da conexão.
 */

import { PrismaClient } from '@prisma/client';
import { createNeonConfig, validateNeonExtensions } from '../src/config/neon.config';
import { ConfigService } from '@nestjs/config';

// Configuração do ambiente
const config = new ConfigService({
  DATABASE_URL: process.env.DATABASE_URL,
  DIRECT_URL: process.env.DIRECT_URL,
  NEON_BRANCH: process.env.NEON_BRANCH || 'main',
  NEON_MAX_CONNECTIONS: process.env.NEON_MAX_CONNECTIONS || '10',
  NEON_CONNECTION_TIMEOUT: process.env.NEON_CONNECTION_TIMEOUT || '5000',
});

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: config.get('DATABASE_URL'),
    },
  },
});

async function main() {
  console.log('🚀 Iniciando migração para Neon...\n');

  try {
    // 1. Validar configuração do Neon
    console.log('📋 1. Validando configuração do Neon...');
    const neonConfig = createNeonConfig(config);
    console.log(`✅ Branch: ${neonConfig.branch}`);
    console.log(`✅ Max Connections: ${neonConfig.maxConnections}\n`);

    // 2. Testar conexão
    console.log('🔗 2. Testando conexão com Neon...');
    await prisma.$connect();
    console.log('✅ Conexão estabelecida com sucesso!\n');

    // 3. Verificar extensões
    console.log('🔍 3. Verificando extensões necessárias...');
    await validateNeonExtensions(prisma);

    // 4. Verificar se as tabelas existem
    console.log('\n📊 4. Verificando estrutura do banco...');
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;
    
    console.log(`✅ Encontradas ${(tables as any[]).length} tabelas:`);
    (tables as any[]).forEach((table: any) => {
      console.log(`   - ${table.table_name}`);
    });

    // 5. Verificar contagem de registros
    console.log('\n📈 5. Verificando dados existentes...');
    const workspaceCount = await prisma.workspace.count();
    const profileCount = await prisma.profile.count();
    const agentCount = await prisma.agent.count();
    
    console.log(`✅ Workspaces: ${workspaceCount}`);
    console.log(`✅ Profiles: ${profileCount}`);
    console.log(`✅ Agents: ${agentCount}`);

    // 6. Testar operações básicas
    console.log('\n🧪 6. Testando operações básicas...');
    
    // Teste de leitura
    const testWorkspace = await prisma.workspace.findFirst();
    if (testWorkspace) {
      console.log(`✅ Leitura: Workspace "${testWorkspace.name}" encontrado`);
    }

    // Teste de escrita (criar um registro temporário)
    const testTag = await prisma.tag.create({
      data: {
        name: 'test-migration',
        color: '#000000',
        workspaceId: testWorkspace?.id || 'temp',
      },
    });
    console.log(`✅ Escrita: Tag de teste criada (ID: ${testTag.id})`);

    // Limpar registro de teste
    await prisma.tag.delete({ where: { id: testTag.id } });
    console.log('✅ Limpeza: Registro de teste removido');

    console.log('\n🎉 Migração para Neon concluída com sucesso!');
    console.log('\n📝 Próximos passos:');
    console.log('   1. Atualize suas variáveis de ambiente');
    console.log('   2. Execute: pnpm prisma generate');
    console.log('   3. Execute: pnpm prisma db seed');
    console.log('   4. Teste sua aplicação');
    console.log('   5. Remova as configurações do Supabase quando estiver tudo funcionando');

  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}

export { main as migrateToNeon };



