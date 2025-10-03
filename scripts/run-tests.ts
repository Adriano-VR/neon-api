#!/usr/bin/env ts-node

import { execSync } from 'child_process';
import * as fs from 'fs';

interface TestConfig {
  name: string;
  command: string;
  description: string;
}

const testConfigs: TestConfig[] = [
  {
    name: 'unit',
    command: 'pnpm run test:unit',
    description: 'Testes unitários - rápidos, usam mocks',
  },
  {
    name: 'credential',
    command: 'pnpm run test:credential',
    description: 'Testes de integração - banco in-memory SQLite',
  },
  {
    name: 'e2e',
    command: 'pnpm run test:e2e',
    description: 'Testes E2E - aplicação completa com banco real',
  },
  {
    name: 'all',
    command: 'pnpm run test:all',
    description: 'Todos os tipos de teste',
  },
];

function showHelp() {
  console.log('🧪 Script de Execução de Testes\n');
  console.log('Uso: pnpm run test:script [tipo] [opções]\n');
  console.log('Tipos disponíveis:');

  testConfigs.forEach(config => {
    console.log(`  ${config.name.padEnd(12)} - ${config.description}`);
  });

  console.log('\nExemplos:');
  console.log('  pnpm run test:script unit');
  console.log('  pnpm run test:script credential');
  console.log('  pnpm run test:script e2e');
  console.log('  pnpm run test:script all');
  console.log('\nOpções adicionais:');
  console.log('  --watch     - Executa em modo watch');
  console.log('  --coverage  - Gera relatório de cobertura');
  console.log('  --verbose   - Output detalhado');
}

function checkPrerequisites() {
  console.log('🔍 Verificando pré-requisitos...\n');

  // Verificar se arquivos de configuração existem
  const requiredFiles = [
    'test/jest-credential.json',
    'test/jest-e2e.json',
    'test/setup.ts',
    'test/setup-credential.ts',
    'test/setup-e2e.ts',
    'prisma/schema-test.prisma',
  ];

  const missingFiles = requiredFiles.filter(file => !fs.existsSync(file));

  if (missingFiles.length > 0) {
    console.error('❌ Arquivos de configuração ausentes:');
    missingFiles.forEach(file => console.error(`   - ${file}`));
    process.exit(1);
  }

  console.log('✅ Todos os arquivos de configuração encontrados');

  // Verificar se dependências estão instaladas
  try {
    execSync('pnpm list jest', { stdio: 'pipe' });
    execSync('pnpm list supertest', { stdio: 'pipe' });
    execSync('pnpm list @nestjs/testing', { stdio: 'pipe' });
    console.log('✅ Dependências de teste instaladas');
  } catch (error) {
    console.error('❌ Dependências de teste não encontradas');
    console.log('Execute: pnpm install');
    process.exit(1);
  }
}

function runTest(testType: string, options: string[] = []) {
  const config = testConfigs.find(c => c.name === testType);

  if (!config) {
    console.error(`❌ Tipo de teste inválido: ${testType}`);
    showHelp();
    process.exit(1);
  }

  console.log(`🚀 Executando ${config.description}...\n`);

  let command = config.command;

  // Adicionar opções
  if (options.includes('--watch')) {
    command += ' --watch';
  }

  if (options.includes('--coverage')) {
    command += ' --coverage';
  }

  if (options.includes('--verbose')) {
    command += ' --verbose';
  }

  try {
    console.log(`Comando: ${command}\n`);
    execSync(command, { stdio: 'inherit', cwd: process.cwd() });
    console.log(`\n✅ ${config.description} concluídos com sucesso!`);
  } catch (error) {
    console.error(`\n❌ ${config.description} falharam`);
    process.exit(1);
  }
}

function setupTestDatabase() {
  console.log('🗄️ Configurando banco de dados para testes...\n');

  try {
    // Para testes de integração (SQLite)
    console.log('Configurando banco SQLite para testes de integração...');
    execSync('pnpm prisma db push --schema=./prisma/schema-test.prisma', {
      stdio: 'inherit'
    });

    console.log('✅ Banco de dados para testes configurado');
  } catch (error) {
    console.warn('⚠️ Erro ao configurar banco de testes (pode ser normal)');
  }
}

// Main execution
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    showHelp();
    return;
  }

  const testType = args[0];
  const options = args.slice(1);

  if (testType === 'setup') {
    setupTestDatabase();
    return;
  }

  if (testType === 'check') {
    checkPrerequisites();
    return;
  }

  // Verificar pré-requisitos antes de executar testes
  checkPrerequisites();

  // Configurar banco se necessário
  if (testType === 'credential' || testType === 'all') {
    setupTestDatabase();
  }

  // Executar testes
  runTest(testType, options);
}

if (require.main === module) {
  main();
}
