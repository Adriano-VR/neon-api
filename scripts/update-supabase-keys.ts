#!/usr/bin/env tsx

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

console.log('🔑 Atualizando chaves do Supabase...');

// Caminho para o arquivo .env
const envPath = join(__dirname, '..', '.env');

try {
  // Lê o arquivo .env atual
  const envContent = readFileSync(envPath, 'utf8');
  
  console.log('📋 Arquivo .env atual encontrado');
  console.log('⚠️  Por favor, forneça as novas chaves do Supabase:');
  console.log('');
  console.log('1. Acesse o painel do Supabase: https://supabase.com/dashboard');
  console.log('2. Vá para Settings > API');
  console.log('3. Copie as seguintes informações:');
  console.log('   - Project URL');
  console.log('   - anon/public key');
  console.log('   - service_role key');
  console.log('');
  console.log('4. Execute este script novamente com as novas chaves');
  console.log('');
  console.log('Exemplo de uso:');
  console.log('pnpm tsx scripts/update-supabase-keys.ts "https://novo-projeto.supabase.co" "nova-anon-key" "nova-service-role-key"');
  console.log('');
  
  // Verifica se as chaves foram fornecidas como argumentos
  const args = process.argv.slice(2);
  
  if (args.length >= 3) {
    const [newUrl, newAnonKey, newServiceRoleKey] = args;
    
    // Atualiza as chaves no conteúdo
    let updatedContent = envContent
      .replace(/SUPABASE_URL=.*/g, `SUPABASE_URL=${newUrl}`)
      .replace(/SUPABASE_ANON_KEY=.*/g, `SUPABASE_ANON_KEY=${newAnonKey}`)
      .replace(/SUPABASE_SERVICE_ROLE_KEY=.*/g, `SUPABASE_SERVICE_ROLE_KEY=${newServiceRoleKey}`);
    
    // Salva o arquivo atualizado
    writeFileSync(envPath, updatedContent);
    
    console.log('✅ Chaves do Supabase atualizadas com sucesso!');
    console.log(`📡 URL: ${newUrl}`);
    console.log(`🔑 Anon Key: ${newAnonKey.substring(0, 20)}...`);
    console.log(`🔐 Service Role Key: ${newServiceRoleKey.substring(0, 20)}...`);
    console.log('');
    console.log('🔄 Reinicie o backend para aplicar as mudanças:');
    console.log('pnpm start:dev');
  } else {
    console.log('❌ Chaves não fornecidas. Execute o script com os argumentos necessários.');
    process.exit(1);
  }
  
} catch (error) {
  console.error('❌ Erro ao atualizar as chaves:', error);
  process.exit(1);
}

