// Setup para testes de integração
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

// Configuração global do Prisma para testes de integração
let prisma: PrismaClient;

// Função para verificar se o container Docker está rodando
async function checkDockerContainer() {
  try {
    const result = execSync(
      'docker ps --filter "name=supersquad-postgres-test" --format "{{.Status}}"',
      {
        encoding: 'utf8',
        stdio: 'pipe',
      },
    );
    return result.trim().length > 0 && result.includes('Up');
  } catch (error) {
    return false;
  }
}

// Função para iniciar o container Docker
async function startDockerContainer() {
  try {
    console.log('🐳 Iniciando container PostgreSQL para testes...');
    execSync('docker-compose -f docker-compose.test.yml up -d', {
      stdio: 'inherit',
      cwd: process.cwd(),
    });

    // Aguardar o container estar pronto
    console.log('⏳ Aguardando container estar pronto...');
    await new Promise((resolve) => setTimeout(resolve, 5000));

    return true;
  } catch (error) {
    console.error('❌ Erro ao iniciar container Docker:', error);
    return false;
  }
}

beforeAll(async () => {
  // Verificar se o container Docker está rodando
  const isContainerRunning = await checkDockerContainer();

  if (!isContainerRunning) {
    console.log('🚀 Container PostgreSQL não está rodando. Iniciando...');
    const started = await startDockerContainer();
    if (!started) {
      throw new Error(
        'Não foi possível iniciar o container PostgreSQL para testes',
      );
    }
  } else {
    console.log('✅ Container PostgreSQL já está rodando');
  }

  // Definir variável de ambiente para o Prisma
  process.env.TEST_DATABASE_URL =
    'postgresql://postgres:postgres@localhost:5433/supersquad_test';

  // Configurar Prisma com banco PostgreSQL de teste
  // Usar variável de ambiente TEST_DATABASE_URL que aponta para um banco separado
  prisma = new PrismaClient({
    datasources: {
      db: {
        url:
          process.env.TEST_DATABASE_URL ||
          'postgresql://postgres:postgres@localhost:5433/supersquad_test',
      },
    },
  });

  // Executar push do schema de teste para criar as tabelas
  try {
    execSync('pnpm prisma db push --schema=./prisma/schema-test.prisma', {
      stdio: 'inherit',
      cwd: process.cwd(),
      env: {
        ...process.env,
        TEST_DATABASE_URL:
          'postgresql://postgres:postgres@localhost:5433/supersquad_test',
      },
    });
  } catch (error) {
    console.warn('Erro ao executar db push:', error);
  }
});

beforeEach(async () => {
  // Limpar banco de dados antes de cada teste
  const tablenames = await prisma.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public';
  `;

  for (const { tablename } of tablenames) {
    if (tablename !== '_prisma_migrations') {
      await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${tablename}" CASCADE;`);
    }
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});

// Exportar para uso nos testes
export { prisma };
