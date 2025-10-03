import { ConfigService } from '@nestjs/config';

/**
 * Configuração específica para Neon Database
 * Neon oferece recursos únicos como branching e autoscaling
 */
export const createNeonConfig = (configService: ConfigService) => {
  const databaseUrl = configService.get<string>('DATABASE_URL');
  const directUrl = configService.get<string>('DIRECT_URL');

  if (!databaseUrl) {
    console.error('🚨 Erro: DATABASE_URL não configurada para Neon!');
    throw new Error('Neon DATABASE_URL configuration missing');
  }

  console.log('🔗 Conectando ao Neon Database...');
  console.log('🌐 URL:', databaseUrl.replace(/:[^:@]*@/, ':***@')); // Mascarar senha
  console.log('✅ Configuração Neon carregada com sucesso!');

  return {
    databaseUrl,
    directUrl,
    // Neon-specific configurations
    connectionPooling: true,
    branching: configService.get<string>('NEON_BRANCH') || 'main',
    // Configurações de performance
    maxConnections: configService.get<number>('NEON_MAX_CONNECTIONS') || 10,
    connectionTimeout: configService.get<number>('NEON_CONNECTION_TIMEOUT') || 5000,
  };
};

/**
 * Valida se as extensões necessárias estão disponíveis no Neon
 */
export const validateNeonExtensions = async (prisma: any) => {
  try {
    console.log('🔍 Verificando extensões do Neon...');
    
    // Verificar extensão pgcrypto (substitui uuid-ossp)
    const pgcryptoResult = await prisma.$queryRaw`
      SELECT * FROM pg_extension WHERE extname = 'pgcrypto';
    `;
    
    // Verificar extensão vector
    const vectorResult = await prisma.$queryRaw`
      SELECT * FROM pg_extension WHERE extname = 'vector';
    `;

    if (pgcryptoResult.length === 0) {
      console.warn('⚠️ Extensão pgcrypto não encontrada. Execute: CREATE EXTENSION "pgcrypto";');
    } else {
      console.log('✅ Extensão pgcrypto disponível');
    }

    if (vectorResult.length === 0) {
      console.warn('⚠️ Extensão vector não encontrada. Execute: CREATE EXTENSION vector;');
    } else {
      console.log('✅ Extensão vector disponível');
    }

    // Testar função gen_random_uuid() do pgcrypto
    try {
      const uuidTest = await prisma.$queryRaw`
        SELECT gen_random_uuid() as test_uuid;
      `;
      console.log('✅ Função gen_random_uuid() funcionando corretamente');
    } catch (error) {
      console.error('❌ Erro ao testar gen_random_uuid():', error.message);
    }

    console.log('🎉 Verificação de extensões concluída!');
  } catch (error) {
    console.error('❌ Erro ao verificar extensões:', error);
    throw error;
  }
};

/**
 * Testa o novo poder do UUID com pgcrypto
 */
export const testNeonUuidPower = async (prisma: any) => {
  try {
    console.log('🧪 Testando poder do UUID com pgcrypto...');
    
    // Teste 1: Gerar UUID único
    const uuid1 = await prisma.$queryRaw`
      SELECT gen_random_uuid() as uuid1;
    `;
    console.log('✅ UUID gerado:', (uuid1 as any[])[0].uuid1);
    
    // Teste 2: Gerar múltiplos UUIDs únicos
    const multipleUuids = await prisma.$queryRaw`
      SELECT gen_random_uuid() as uuid FROM generate_series(1, 5);
    `;
    console.log('✅ Múltiplos UUIDs gerados:', (multipleUuids as any[]).length);
    
    // Teste 3: Verificar se são únicos
    const uniqueCheck = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT gen_random_uuid()) as unique_count 
      FROM generate_series(1, 100);
    `;
    const uniqueCount = (uniqueCheck as any[])[0].unique_count;
    console.log(`✅ Unicidade testada: ${uniqueCount}/100 UUIDs únicos`);
    
    // Teste 4: Performance
    const startTime = Date.now();
    await prisma.$queryRaw`
      SELECT gen_random_uuid() FROM generate_series(1, 1000);
    `;
    const duration = Date.now() - startTime;
    console.log(`⚡ Performance: 1000 UUIDs gerados em ${duration}ms`);
    
    console.log('🎉 Teste do poder UUID concluído com sucesso!');
    return true;
  } catch (error) {
    console.error('❌ Erro ao testar poder UUID:', error);
    return false;
  }
};

/**
 * Configurações específicas para desenvolvimento com Neon
 */
export const getNeonDevelopmentConfig = () => ({
  // Usar branch de desenvolvimento se disponível
  branch: process.env.NEON_BRANCH || 'main',
  // Configurações de debug
  debug: process.env.NODE_ENV === 'development',
  // Logs de query em desenvolvimento
  logQueries: process.env.NODE_ENV === 'development',
  // Configurações específicas para UUID
  uuidConfig: {
    provider: 'pgcrypto',
    function: 'gen_random_uuid()',
    performance: 'high',
    uniqueness: 'guaranteed',
  },
});

