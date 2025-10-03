import { PrismaClient } from '@prisma/client';

async function setupTestDatabase() {
  console.log('🔧 Configurando banco de dados para testes...');
  
  // Conectar ao banco principal para criar o banco de teste
  const mainPrisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/supersquad'
      }
    }
  });

  try {
    // Criar banco de teste se não existir
    await mainPrisma.$executeRawUnsafe(`
      CREATE DATABASE supersquad_test
      WHERE NOT EXISTS (
        SELECT FROM pg_database WHERE datname = 'supersquad_test'
      );
    `);
    
    console.log('✅ Banco de teste criado/verificado');
  } catch (error) {
    console.log('ℹ️ Banco de teste já existe ou erro na criação:', error);
  } finally {
    await mainPrisma.$disconnect();
  }

  // Conectar ao banco de teste e aplicar schema
  const testPrisma = new PrismaClient({
    datasources: {
      db: {
        url: 'postgresql://postgres:postgres@localhost:5432/supersquad_test'
      }
    }
  });

  try {
    // Aplicar schema no banco de teste
    const { execSync } = require('child_process');
    execSync('pnpm prisma db push --schema=./prisma/schema-test.prisma', { 
      stdio: 'inherit', 
      cwd: process.cwd(),
      env: {
        ...process.env,
        TEST_DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/supersquad_test'
      }
    });
    
    console.log('✅ Schema aplicado no banco de teste');
  } catch (error) {
    console.error('❌ Erro ao aplicar schema:', error);
  } finally {
    await testPrisma.$disconnect();
  }
}

if (require.main === module) {
  setupTestDatabase()
    .then(() => {
      console.log('🎉 Setup do banco de teste concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro no setup:', error);
      process.exit(1);
    });
}
