// Setup para testes E2E
import { PrismaClient } from '@prisma/client';

// Configuração global para testes E2E
let prisma: PrismaClient;

beforeAll(async () => {
  // Para E2E, usar banco de teste real configurado via env
  // Fallback para DATABASE_URL se TEST_DATABASE_URL não estiver configurado
  const testDatabaseUrl = process.env.TEST_DATABASE_URL;

  if (!testDatabaseUrl) {
    console.log(
      '⚠️ TEST_DATABASE_URL não configurado, pulando setup de banco para E2E',
    );
    return;
  }

  console.log(
    `🗄️ Usando banco para testes E2E: ${testDatabaseUrl.includes('test') ? 'TEST_DATABASE_URL' : 'DATABASE_URL (fallback)'}`,
  );

  prisma = new PrismaClient({
    datasources: {
      db: {
        url: testDatabaseUrl,
      },
    },
  });

  // Garantir que as tabelas existem
  await prisma.$connect();
});

beforeEach(async () => {
  if (!prisma) return;

  try {
    // Para E2E, apenas limpar dados, não recriar estrutura
    const tablenames = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename NOT LIKE '_prisma_migrations';
    `;

    // Desabilitar constraints temporariamente
    await prisma.$executeRaw`SET session_replication_role = replica;`;

    for (const { tablename } of tablenames) {
      await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${tablename}" CASCADE;`);
    }

    // Reabilitar constraints
    await prisma.$executeRaw`SET session_replication_role = DEFAULT;`;
  } catch (error) {
    console.log('⚠️ Erro ao limpar banco E2E:', error.message);
  }
});

afterAll(async () => {
  if (prisma) {
    await prisma.$disconnect();
  }
});

// Exportar para uso nos testes
export { prisma };
