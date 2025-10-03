#!/usr/bin/env tsx

/**
 * Script de Teste: Migração Neon
 * 
 * Este script testa se a migração para o Neon foi bem-sucedida,
 * verificando conexão, extensões e funcionalidades básicas.
 */

import { PrismaClient } from '@prisma/client';
import { createNeonConfig } from '../src/config/neon.config';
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

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  message: string;
  duration: number;
}

const testResults: TestResult[] = [];

async function runTest(name: string, testFn: () => Promise<void>): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    await testFn();
    const duration = Date.now() - startTime;
    return {
      name,
      status: 'PASS',
      message: '✅ Teste passou com sucesso',
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    return {
      name,
      status: 'FAIL',
      message: `❌ Erro: ${error.message}`,
      duration,
    };
  }
}

async function testConnection() {
  await prisma.$connect();
  console.log('🔗 Conexão estabelecida com sucesso');
}

async function testExtensions() {
  // Testar extensão pgcrypto
  const uuidResult = await prisma.$queryRaw`
    SELECT gen_random_uuid() as uuid;
  `;
  
  if (!uuidResult || (uuidResult as any[]).length === 0) {
    throw new Error('Extensão pgcrypto não está funcionando');
  }

  // Testar extensão vector (se disponível)
  try {
    await prisma.$queryRaw`
      SELECT '[1,2,3]'::vector as test_vector;
    `;
    console.log('✅ Extensão vector funcionando');
  } catch (error) {
    console.log('⚠️ Extensão vector não disponível (opcional)');
  }
}

async function testBasicOperations() {
  // Teste de leitura
  const workspaces = await prisma.workspace.findMany({ take: 1 });
  console.log(`📊 Encontrados ${workspaces.length} workspaces`);

  // Criar workspace temporário se não existir nenhum
  let workspaceId = workspaces[0]?.id;
  if (!workspaceId) {
    const tempWorkspace = await prisma.workspace.create({
      data: {
        name: 'Test Workspace',
        slug: 'test-workspace-' + Date.now(),
        settings: {},
      },
    });
    workspaceId = tempWorkspace.id;
    console.log('📝 Workspace temporário criado para teste');
  }

  // Teste de escrita (criar um registro temporário)
  const testTag = await prisma.tag.create({
    data: {
      name: 'test-migration-' + Date.now(),
      color: '#000000',
      workspaceId: workspaceId,
    },
  });

  // Teste de atualização
  await prisma.tag.update({
    where: { id: testTag.id },
    data: { name: 'test-updated' },
  });

  // Teste de exclusão
  await prisma.tag.delete({ where: { id: testTag.id } });

  // Limpar workspace temporário se foi criado
  if (!workspaces[0]) {
    await prisma.workspace.delete({ where: { id: workspaceId } });
    console.log('🧹 Workspace temporário removido');
  }
}

async function testComplexQueries() {
  // Teste de join
  const workspaceWithAgents = await prisma.workspace.findFirst({
    include: {
      agents: {
        take: 1,
      },
    },
  });

  if (!workspaceWithAgents) {
    console.log('⚠️ Nenhum workspace com agentes encontrado');
  } else {
    console.log(`🏢 Workspace "${workspaceWithAgents.name}" com ${workspaceWithAgents.agents.length} agentes`);
  }
}

async function testPerformance() {
  const startTime = Date.now();
  
  // Executar query complexa
  await prisma.workspace.findMany({
    include: {
      agents: {
        take: 5,
        include: {
          createdBy: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
      members: {
        take: 5,
      },
    },
  });

  const duration = Date.now() - startTime;
  console.log(`⚡ Query complexa executada em ${duration}ms`);
  
  if (duration > 5000) {
    throw new Error(`Query muito lenta: ${duration}ms`);
  }
}

async function testTransactions() {
  await prisma.$transaction(async (tx) => {
    // Criar workspace temporário
    const workspace = await tx.workspace.create({
      data: {
        name: 'Test Transaction',
        slug: 'test-transaction-' + Date.now(),
        settings: {},
      },
    });

    // Criar tag associada
    const tag = await tx.tag.create({
      data: {
        name: 'Test Tag',
        color: '#FF0000',
        workspaceId: workspace.id,
      },
    });

    // Verificar se ambos foram criados
    if (!workspace || !tag) {
      throw new Error('Transação falhou');
    }

    // Limpar dados de teste
    await tx.tag.delete({ where: { id: tag.id } });
    await tx.workspace.delete({ where: { id: workspace.id } });
  });
}

async function testDataIntegrity() {
  // Verificar se não há dados órfãos
  const orphanedTags = await prisma.tag.findMany({
    where: {
      workspace: null,
    },
  });

  if (orphanedTags.length > 0) {
    console.log(`⚠️ Encontradas ${orphanedTags.length} tags órfãs`);
  } else {
    console.log('✅ Integridade referencial OK');
  }
}

async function main() {
  console.log('🧪 Iniciando testes de migração Neon...\n');

  try {
    // Executar testes
    testResults.push(await runTest('Conexão', testConnection));
    testResults.push(await runTest('Extensões', testExtensions));
    testResults.push(await runTest('Operações Básicas', testBasicOperations));
    testResults.push(await runTest('Queries Complexas', testComplexQueries));
    testResults.push(await runTest('Performance', testPerformance));
    testResults.push(await runTest('Transações', testTransactions));
    testResults.push(await runTest('Integridade de Dados', testDataIntegrity));

    // Relatório final
    console.log('\n📊 RELATÓRIO DE TESTES');
    console.log('======================');
    
    const passed = testResults.filter(r => r.status === 'PASS').length;
    const failed = testResults.filter(r => r.status === 'FAIL').length;
    const total = testResults.length;
    
    console.log(`✅ Testes passaram: ${passed}/${total}`);
    console.log(`❌ Testes falharam: ${failed}/${total}`);
    console.log(`📊 Taxa de sucesso: ${((passed / total) * 100).toFixed(1)}%`);

    console.log('\n📋 Detalhes dos Testes:');
    testResults.forEach(result => {
      const status = result.status === 'PASS' ? '✅' : '❌';
      console.log(`   ${status} ${result.name}: ${result.message} (${result.duration}ms)`);
    });

    if (failed === 0) {
      console.log('\n🎉 Todos os testes passaram! Migração para Neon foi bem-sucedida!');
      console.log('\n📝 Próximos passos:');
      console.log('   1. Configure suas variáveis de ambiente de produção');
      console.log('   2. Execute: pnpm prisma db seed');
      console.log('   3. Teste sua aplicação completa');
      console.log('   4. Configure monitoramento no Neon');
    } else {
      console.log('\n⚠️ Alguns testes falharam. Verifique os erros acima.');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Erro durante os testes:', error);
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

export { main as testNeonMigration };

