#!/usr/bin/env tsx

import { execSync } from 'child_process';
import { copyFileSync, existsSync } from 'fs';
import { join } from 'path';

console.log('🚀 Iniciando deploy do backend no Fly...');

const backendDir = __dirname.replace('/scripts', '');
const workspaceRoot = join(backendDir, '../../');

try {
  // Copiar pnpm-lock.yaml do workspace raiz
  const pnpmLockPath = join(workspaceRoot, 'pnpm-lock.yaml');
  const backendPnpmLockPath = join(backendDir, 'pnpm-lock.yaml');
  
  if (!existsSync(pnpmLockPath)) {
    throw new Error('❌ pnpm-lock.yaml não encontrado no workspace raiz');
  }
  
  console.log('📋 Copiando pnpm-lock.yaml...');
  copyFileSync(pnpmLockPath, backendPnpmLockPath);
  console.log('✅ pnpm-lock.yaml copiado com sucesso');
  
  // Fazer deploy no Fly
  console.log('🚀 Fazendo deploy no Fly...');
  execSync('fly deploy', { 
    cwd: backendDir, 
    stdio: 'inherit',
    env: { ...process.env, FORCE_COLOR: '1' }
  });
  
  console.log('🎉 Deploy concluído com sucesso!');
  
} catch (error) {
  console.error('❌ Erro durante o deploy:', error);
  process.exit(1);
}
