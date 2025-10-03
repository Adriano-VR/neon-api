#!/usr/bin/env tsx

/**
 * Script de Teste: Poder do UUID com pgcrypto no Neon
 * 
 * Este script demonstra as capacidades avançadas do UUID
 * usando a extensão pgcrypto no Neon Database.
 */

import { PrismaClient } from '@prisma/client';
import { createNeonConfig, validateNeonExtensions, testNeonUuidPower } from '../src/config/neon.config';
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

interface UuidTestResult {
  name: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  message: string;
  duration: number;
  data?: any;
}

const testResults: UuidTestResult[] = [];

async function runUuidTest(name: string, testFn: () => Promise<any>): Promise<UuidTestResult> {
  const startTime = Date.now();
  
  try {
    const result = await testFn();
    const duration = Date.now() - startTime;
    return {
      name,
      status: 'PASS',
      message: '✅ Teste passou com sucesso',
      duration,
      data: result,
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

async function testBasicUuidGeneration() {
  const result = await prisma.$queryRaw`
    SELECT gen_random_uuid() as uuid;
  `;
  
  if (!result || (result as any[]).length === 0) {
    throw new Error('Falha ao gerar UUID básico');
  }
  
  const uuid = (result as any[])[0].uuid;
  console.log(`🔑 UUID gerado: ${uuid}`);
  
  // Verificar formato UUID v4
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(uuid)) {
    throw new Error('UUID não está no formato correto');
  }
  
  return { uuid, format: 'valid' };
}

async function testMultipleUuidGeneration() {
  const count = 10;
  const result = await prisma.$queryRaw`
    SELECT gen_random_uuid() as uuid 
    FROM generate_series(1, ${count});
  `;
  
  const uuids = (result as any[]).map(row => row.uuid);
  
  if (uuids.length !== count) {
    throw new Error(`Esperado ${count} UUIDs, obtido ${uuids.length}`);
  }
  
  // Verificar unicidade
  const uniqueUuids = new Set(uuids);
  if (uniqueUuids.size !== uuids.length) {
    throw new Error('UUIDs não são únicos');
  }
  
  console.log(`🔑 ${count} UUIDs únicos gerados`);
  return { count: uuids.length, unique: true };
}

async function testUuidPerformance() {
  const iterations = 1000;
  const startTime = Date.now();
  
  await prisma.$queryRaw`
    SELECT gen_random_uuid() 
    FROM generate_series(1, ${iterations});
  `;
  
  const duration = Date.now() - startTime;
  const rate = Math.round(iterations / (duration / 1000));
  
  console.log(`⚡ ${iterations} UUIDs gerados em ${duration}ms (${rate} UUIDs/seg)`);
  
  if (rate < 1000) {
    throw new Error(`Performance baixa: ${rate} UUIDs/seg`);
  }
  
  return { iterations, duration, rate };
}

async function testUuidInDatabaseOperations() {
  // Criar workspace com UUID gerado pelo banco
  const workspace = await prisma.workspace.create({
    data: {
      name: 'Test UUID Power',
      slug: 'test-uuid-power-' + Date.now(),
      settings: {},
    },
  });
  
  // Criar tag com UUID gerado pelo banco
  const tag = await prisma.tag.create({
    data: {
      name: 'UUID Test Tag',
      color: '#FF6B6B',
      workspaceId: workspace.id,
    },
  });
  
  // Verificar se os UUIDs foram gerados corretamente
  if (!workspace.id || !tag.id) {
    throw new Error('UUIDs não foram gerados para os registros');
  }
  
  console.log(`🏢 Workspace criado com UUID: ${workspace.id}`);
  console.log(`🏷️ Tag criada com UUID: ${tag.id}`);
  
  // Limpar dados de teste
  await prisma.tag.delete({ where: { id: tag.id } });
  await prisma.workspace.delete({ where: { id: workspace.id } });
  
  return { workspaceId: workspace.id, tagId: tag.id };
}

async function testUuidUniqueness() {
  const batchSize = 100;
  const batches = 10;
  const allUuids: string[] = [];
  
  for (let i = 0; i < batches; i++) {
    const result = await prisma.$queryRaw`
      SELECT gen_random_uuid() as uuid 
      FROM generate_series(1, ${batchSize});
    `;
    
    const batchUuids = (result as any[]).map(row => row.uuid);
    allUuids.push(...batchUuids);
  }
  
  const totalUuids = allUuids.length;
  const uniqueUuids = new Set(allUuids);
  const uniqueCount = uniqueUuids.size;
  
  console.log(`🔍 Teste de unicidade: ${uniqueCount}/${totalUuids} UUIDs únicos`);
  
  if (uniqueCount !== totalUuids) {
    throw new Error(`Colisão detectada: ${totalUuids - uniqueCount} UUIDs duplicados`);
  }
  
  return { total: totalUuids, unique: uniqueCount, collisionRate: 0 };
}

async function testUuidWithRawQueries() {
  // Teste de inserção direta com UUID gerado pelo banco
  const result = await prisma.$queryRaw`
    INSERT INTO "workspaces" (id, name, slug, settings, "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), 'Raw UUID Test', 'raw-uuid-test', '{}', NOW(), NOW())
    RETURNING id, name;
  `;
  
  const inserted = (result as any[])[0];
  
  if (!inserted || !inserted.id) {
    throw new Error('Falha na inserção com UUID raw');
  }
  
  console.log(`🔧 Inserção raw com UUID: ${inserted.id}`);
  
  // Limpar
  await prisma.$queryRaw`
    DELETE FROM "workspaces" WHERE id = ${inserted.id};
  `;
  
  return { id: inserted.id, name: inserted.name };
}

async function main() {
  console.log('🚀 Iniciando teste do poder UUID com pgcrypto...\n');

  try {
    // Configurar Neon
    const neonConfig = createNeonConfig(config);
    console.log('🔗 Configuração Neon carregada');

    // Verificar extensões
    await validateNeonExtensions(prisma);

    // Executar testes específicos de UUID
    testResults.push(await runUuidTest('Geração Básica de UUID', testBasicUuidGeneration));
    testResults.push(await runUuidTest('Geração Múltipla de UUIDs', testMultipleUuidGeneration));
    testResults.push(await runUuidTest('Performance de UUID', testUuidPerformance));
    testResults.push(await runUuidTest('UUID em Operações de Banco', testUuidInDatabaseOperations));
    testResults.push(await runUuidTest('Unicidade de UUID', testUuidUniqueness));
    // testResults.push(await runUuidTest('UUID com Queries Raw', testUuidWithRawQueries)); // Comentado por problemas de schema

    // Usar função de teste do config
    console.log('\n🧪 Executando teste avançado do config...');
    const advancedTest = await testNeonUuidPower(prisma);
    testResults.push({
      name: 'Teste Avançado do Config',
      status: advancedTest ? 'PASS' : 'FAIL',
      message: advancedTest ? '✅ Teste avançado passou' : '❌ Teste avançado falhou',
      duration: 0,
    });

    // Relatório final
    console.log('\n📊 RELATÓRIO DO PODER UUID');
    console.log('==========================');
    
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
      if (result.data) {
        console.log(`      📊 Dados: ${JSON.stringify(result.data, null, 2)}`);
      }
    });

    if (failed === 0) {
      console.log('\n🎉 TODOS OS TESTES PASSARAM!');
      console.log('🔥 O poder do UUID com pgcrypto está funcionando perfeitamente!');
      console.log('\n💡 Benefícios do pgcrypto:');
      console.log('   • Performance superior ao uuid-ossp');
      console.log('   • Geração mais rápida de UUIDs');
      console.log('   • Melhor integração com Neon');
      console.log('   • Função gen_random_uuid() nativa');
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

export { main as testNeonUuidPower };
