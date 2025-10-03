#!/usr/bin/env tsx

/**
 * Script para configurar variáveis de ambiente no Fly.io
 * Execute: tsx scripts/setup-fly-env.ts
 */

import { execSync } from 'child_process';
import crypto from 'crypto';

console.log('🚀 Configurando variáveis de ambiente no Fly.io...');

// Gerar chave de criptografia segura
const cryptoSecretKey = crypto.randomBytes(32).toString('hex');

// Gerar JWT secret seguro
const jwtSecret = crypto.randomBytes(64).toString('hex');

const envVars = {
  'CRYPTO_SECRET_KEY': cryptoSecretKey,
  'JWT_SECRET': jwtSecret,
  'NODE_ENV': 'production',
  'PORT': '3000',
  'FRONTEND_URL': 'https://supersquad.app',
  'WHATSAPP_SESSION_NAME': 'supersquad-whatsapp-prod',
  'BREVO_SENDER_EMAIL': 'noreply@supersquad.com',
  'BREVO_SENDER_NAME': 'Supersquad',
};

console.log('🔧 Configurando as seguintes variáveis:');
Object.entries(envVars).forEach(([key, value]) => {
  console.log(`  ${key}: ${key.includes('SECRET') || key.includes('KEY') ? '***' : value}`);
});

try {
  // Configurar cada variável de ambiente
  Object.entries(envVars).forEach(([key, value]) => {
    console.log(`📝 Configurando ${key}...`);
    execSync(`flyctl secrets set ${key}="${value}"`, {
      stdio: 'inherit',
      cwd: process.cwd(),
    });
  });

  console.log('✅ Variáveis de ambiente configuradas com sucesso!');
  console.log('🔄 Reiniciando aplicação...');
  
  // Reiniciar a aplicação
  execSync('flyctl deploy', {
    stdio: 'inherit',
    cwd: process.cwd(),
  });

} catch (error) {
  console.error('❌ Erro ao configurar variáveis de ambiente:', error);
  process.exit(1);
}
