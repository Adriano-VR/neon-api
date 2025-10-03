#!/usr/bin/env ts-node

import { execSync } from 'child_process';

// Importar a classe DockerTestDB do arquivo docker-test-db.ts
const { DockerTestDB } = require('./docker-test-db');

async function runTestsWithDocker() {
  const dockerDB = new DockerTestDB();

  try {
    console.log('🚀 Iniciando ambiente de testes com Docker...');

    // Iniciar container PostgreSQL
    await dockerDB.start();

    console.log('📊 Executando testes de integração...');

    // Executar testes de integração
    execSync('pnpm run test:credential', {
      stdio: 'inherit',
      cwd: process.cwd(),
      env: {
        ...process.env,
        TEST_DATABASE_URL: 'postgresql://postgres:postgres@localhost:5433/supersquad_test'
      }
    });

    console.log('✅ Testes executados com sucesso!');

  } catch (error: any) {
    console.error('❌ Erro durante execução dos testes:', error.message);
    process.exit(1);
  } finally {
    // Não parar o container automaticamente para permitir inspeção
    console.log('💡 Container PostgreSQL mantido rodando para inspeção.');
    console.log('💡 Use "pnpm run test:docker:stop" para parar o container.');
  }
}

if (require.main === module) {
  runTestsWithDocker();
}
