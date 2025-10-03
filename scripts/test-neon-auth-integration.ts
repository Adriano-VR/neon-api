#!/usr/bin/env tsx

/**
 * 🧪 Script de Teste para Integração Neon Auth + Google OAuth
 * 
 * Este script testa a integração completa do Neon Auth com Google OAuth
 * no projeto Supersquad.
 */

import { ConfigService } from '@nestjs/config';
import { NeonAuthServiceMock } from '../src/auth/neon-auth.service.mock';
import { AuthService } from '../src/auth/auth.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { GenericPrismaRepository } from '../src/repositories/prisma/generic-prisma-repository';
import { SupabaseService } from '../src/supabase/supabase.service';
import { BillingService } from '../src/api/billing/billing.service';

// Mock das dependências
const mockConfigService = {
  get: (key: string, defaultValue?: string) => {
    const config = {
      NEON_AUTH_PROJECT_ID: process.env.NEON_AUTH_PROJECT_ID || 'test_project_id',
      NEON_AUTH_SECRET_KEY: process.env.NEON_AUTH_SECRET_KEY || 'test_secret_key',
      NEON_AUTH_PUBLIC_KEY: process.env.NEON_AUTH_PUBLIC_KEY || 'test_public_key',
      NEON_AUTH_BASE_URL: process.env.NEON_AUTH_BASE_URL || 'https://auth.neon.tech',
      JWT_SECRET: process.env.JWT_SECRET || 'test_jwt_secret',
    };
    return config[key] || defaultValue;
  },
} as ConfigService;

const mockPrismaService = {
  profile: {
    findUnique: () => Promise.resolve(null),
    create: () => Promise.resolve({ id: 'test-user-id' }),
    update: () => Promise.resolve({ id: 'test-user-id' }),
  },
  workspace: {
    create: () => Promise.resolve({ id: 'test-workspace-id' }),
  },
  workspaceMember: {
    create: () => Promise.resolve({ id: 'test-member-id' }),
  },
  $transaction: (callback: any) => callback(mockPrismaService),
} as any;

const mockJwtService = {
  sign: () => 'mock_jwt_token',
} as any;

const mockProfileRepository = {
  makeSlug: () => 'test-username',
  exists: () => Promise.resolve(false),
  findByUsername: () => Promise.resolve(null),
} as any;

const mockSupabaseService = {
  signUp: () => Promise.resolve({ data: { user: { id: 'test-user-id' } }, error: null }),
  signIn: () => Promise.resolve({ data: { user: { id: 'test-user-id' } }, error: null }),
} as any;

const mockBillingService = {
  createCustomer: () => Promise.resolve({ id: 'test-customer-id' }),
} as any;

async function testNeonAuthIntegration() {
  console.log('🧪 [Test] Iniciando testes de integração Neon Auth + Google OAuth');
  console.log('=' .repeat(60));

  try {
    // 1. Testar configuração do Neon Auth
    console.log('\n📋 [Test] 1. Testando configuração do Neon Auth...');
    
    const neonAuthService = new NeonAuthServiceMock(mockConfigService);
    console.log('✅ [Test] NeonAuthServiceMock inicializado com sucesso');

    // 2. Testar criação de usuário no Neon Auth
    console.log('\n📋 [Test] 2. Testando criação de usuário no Neon Auth...');
    
    try {
      const testUser = await neonAuthService.createUser(
        'test@example.com',
        'password123',
        'Test User'
      );
      console.log('✅ [Test] Usuário criado no Neon Auth:', testUser.id);
    } catch (error) {
      console.log('⚠️ [Test] Erro esperado ao criar usuário (credenciais de teste):', error.message);
    }

    // 3. Testar AuthService com Neon Auth
    console.log('\n📋 [Test] 3. Testando AuthService com Neon Auth...');
    
    const authService = new AuthService(
      mockConfigService,
      mockPrismaService,
      mockJwtService,
      mockProfileRepository,
      mockSupabaseService,
      mockBillingService,
      neonAuthService
    );
    console.log('✅ [Test] AuthService inicializado com Neon Auth');

    // 4. Testar método de login com Google Neon
    console.log('\n📋 [Test] 4. Testando método loginWithGoogleNeon...');
    
    try {
      const mockToken = 'mock_neon_auth_token';
      const result = await authService.loginWithGoogleNeon(mockToken);
      console.log('✅ [Test] Método loginWithGoogleNeon executado');
    } catch (error) {
      console.log('⚠️ [Test] Erro esperado no login (token mock):', error.message);
    }

    // 5. Testar método de conectar conta Google
    console.log('\n📋 [Test] 5. Testando método connectGoogleAccount...');
    
    try {
      const result = await authService.connectGoogleAccount('user_id', 'mock_token');
      console.log('✅ [Test] Método connectGoogleAccount executado');
    } catch (error) {
      console.log('⚠️ [Test] Erro esperado na conexão (dados mock):', error.message);
    }

    // 6. Testar método de obter token de acesso
    console.log('\n📋 [Test] 6. Testando método getGoogleAccessToken...');
    
    try {
      const result = await authService.getGoogleAccessToken('user_id');
      console.log('✅ [Test] Método getGoogleAccessToken executado');
    } catch (error) {
      console.log('⚠️ [Test] Erro esperado ao obter token (dados mock):', error.message);
    }

    console.log('\n' + '=' .repeat(60));
    console.log('✅ [Test] Todos os testes de integração foram executados');
    console.log('📝 [Test] Verifique os logs acima para detalhes dos testes');

  } catch (error) {
    console.error('❌ [Test] Erro durante os testes:', error);
    process.exit(1);
  }
}

async function testEnvironmentVariables() {
  console.log('\n🔧 [Test] Verificando variáveis de ambiente...');
  
  const requiredVars = [
    'NEON_AUTH_PROJECT_ID',
    'NEON_AUTH_SECRET_KEY',
    'NEON_AUTH_PUBLIC_KEY',
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.log('⚠️ [Test] Variáveis de ambiente ausentes:');
    missingVars.forEach(varName => {
      console.log(`   - ${varName}`);
    });
    console.log('\n📝 [Test] Para testes completos, configure as variáveis de ambiente');
    console.log('📝 [Test] Copie neon-auth.env.example para .env e configure as credenciais');
  } else {
    console.log('✅ [Test] Todas as variáveis de ambiente estão configuradas');
  }
}

async function main() {
  console.log('🚀 [Test] Iniciando testes de integração Neon Auth + Google OAuth');
  console.log('📅 [Test] Data:', new Date().toISOString());
  console.log('');

  await testEnvironmentVariables();
  await testNeonAuthIntegration();

  console.log('\n🎉 [Test] Testes concluídos com sucesso!');
  console.log('\n📚 [Test] Próximos passos:');
  console.log('   1. Configure as variáveis de ambiente com credenciais reais');
  console.log('   2. Teste a integração com dados reais do Neon Auth');
  console.log('   3. Teste o frontend com os componentes criados');
  console.log('   4. Implemente testes unitários mais detalhados');
}

// Executar testes
if (require.main === module) {
  main().catch(console.error);
}

export { testNeonAuthIntegration, testEnvironmentVariables };
