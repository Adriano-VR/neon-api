#!/usr/bin/env tsx

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

/**
 * Script para copiar as credenciais do Digital Ocean Spaces
 * do projeto Freespirit para o projeto Supersquad
 */
async function copyDigitalOceanCredentials() {
  console.log('🔄 [Script] Iniciando cópia das credenciais do Digital Ocean Spaces...');

  try {
    // Caminhos dos arquivos
    const freespiritEnvPath = join(process.cwd(), '../../../freespirit/apps/backend/.env');
    const supersquadEnvPath = join(process.cwd(), '.env');
    const supersquadEnvExamplePath = join(process.cwd(), 'env.example');

    // Verificar se o arquivo .env do Freespirit existe
    if (!existsSync(freespiritEnvPath)) {
      console.error('❌ [Script] Arquivo .env do Freespirit não encontrado em:', freespiritEnvPath);
      console.log('💡 [Script] Certifique-se de que o projeto Freespirit está configurado corretamente');
      return;
    }

    // Ler o arquivo .env do Freespirit
    const freespiritEnvContent = readFileSync(freespiritEnvPath, 'utf-8');
    console.log('✅ [Script] Arquivo .env do Freespirit lido com sucesso');

    // Extrair as credenciais do Digital Ocean Spaces
    const doCredentials = extractDigitalOceanCredentials(freespiritEnvContent);
    
    if (!doCredentials) {
      console.error('❌ [Script] Credenciais do Digital Ocean Spaces não encontradas no arquivo do Freespirit');
      return;
    }

    console.log('✅ [Script] Credenciais do Digital Ocean Spaces extraídas');

    // Verificar se o arquivo .env do Supersquad existe
    let supersquadEnvContent = '';
    if (existsSync(supersquadEnvPath)) {
      supersquadEnvContent = readFileSync(supersquadEnvPath, 'utf-8');
      console.log('✅ [Script] Arquivo .env do Supersquad encontrado');
    } else {
      console.log('📝 [Script] Arquivo .env do Supersquad não encontrado, será criado');
    }

    // Atualizar ou adicionar as credenciais
    const updatedEnvContent = updateEnvCredentials(supersquadEnvContent, doCredentials);

    // Salvar o arquivo .env atualizado
    writeFileSync(supersquadEnvPath, updatedEnvContent);
    console.log('✅ [Script] Arquivo .env do Supersquad atualizado com sucesso');

    // Atualizar também o env.example se existir
    if (existsSync(supersquadEnvExamplePath)) {
      const exampleContent = readFileSync(supersquadEnvExamplePath, 'utf-8');
      const updatedExampleContent = updateEnvCredentials(exampleContent, doCredentials, true);
      writeFileSync(supersquadEnvExamplePath, updatedExampleContent);
      console.log('✅ [Script] Arquivo env.example atualizado com sucesso');
    }

    console.log('🎉 [Script] Cópia das credenciais concluída com sucesso!');
    console.log('📋 [Script] Credenciais copiadas:');
    console.log(`   - DO_SPACES_REGION: ${doCredentials.region}`);
    console.log(`   - DO_SPACES_ENDPOINT: ${doCredentials.endpoint}`);
    console.log(`   - DO_SPACES_BUCKET_NAME: ${doCredentials.bucketName}`);
    console.log(`   - DO_SPACES_ACCESS_KEY_ID: ${doCredentials.accessKeyId ? '***' + doCredentials.accessKeyId.slice(-4) : 'não encontrada'}`);
    console.log(`   - DO_SPACES_SECRET_ACCESS_KEY: ${doCredentials.secretAccessKey ? '***' + doCredentials.secretAccessKey.slice(-4) : 'não encontrada'}`);

  } catch (error) {
    console.error('❌ [Script] Erro durante a cópia das credenciais:', error);
    process.exit(1);
  }
}

/**
 * Extrai as credenciais do Digital Ocean Spaces do conteúdo do arquivo .env
 */
function extractDigitalOceanCredentials(envContent: string) {
  const lines = envContent.split('\n');
  const credentials: any = {};

  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (trimmedLine.startsWith('DO_SPACES_REGION=')) {
      credentials.region = trimmedLine.split('=')[1];
    } else if (trimmedLine.startsWith('DO_SPACES_ENDPOINT=')) {
      credentials.endpoint = trimmedLine.split('=')[1];
    } else if (trimmedLine.startsWith('DO_SPACES_ACCESS_KEY_ID=')) {
      credentials.accessKeyId = trimmedLine.split('=')[1];
    } else if (trimmedLine.startsWith('DO_SPACES_SECRET_ACCESS_KEY=')) {
      credentials.secretAccessKey = trimmedLine.split('=')[1];
    } else if (trimmedLine.startsWith('DO_SPACES_BUCKET_NAME=')) {
      credentials.bucketName = trimmedLine.split('=')[1];
    }
  }

  // Verificar se todas as credenciais necessárias foram encontradas
  const requiredFields = ['region', 'endpoint', 'accessKeyId', 'secretAccessKey', 'bucketName'];
  const missingFields = requiredFields.filter(field => !credentials[field]);

  if (missingFields.length > 0) {
    console.warn('⚠️ [Script] Credenciais incompletas. Campos faltando:', missingFields);
    return null;
  }

  return credentials;
}

/**
 * Atualiza o conteúdo do arquivo .env com as credenciais do Digital Ocean Spaces
 */
function updateEnvCredentials(envContent: string, credentials: any, isExample: boolean = false) {
  const lines = envContent.split('\n');
  const updatedLines: string[] = [];
  let doSectionFound = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();

    // Verificar se já existe uma seção do Digital Ocean Spaces
    if (trimmedLine.includes('# Digital Ocean Spaces Configuration')) {
      doSectionFound = true;
      updatedLines.push(line);
      
      // Adicionar ou atualizar as credenciais
      updatedLines.push(`DO_SPACES_REGION=${isExample ? credentials.region : credentials.region}`);
      updatedLines.push(`DO_SPACES_ENDPOINT=${isExample ? credentials.endpoint : credentials.endpoint}`);
      updatedLines.push(`DO_SPACES_ACCESS_KEY_ID=${isExample ? 'your_access_key_id_here' : credentials.accessKeyId}`);
      updatedLines.push(`DO_SPACES_SECRET_ACCESS_KEY=${isExample ? 'your_secret_access_key_here' : credentials.secretAccessKey}`);
      updatedLines.push(`DO_SPACES_BUCKET_NAME=${isExample ? 'supersquad' : credentials.bucketName}`);
      
      // Pular as linhas existentes do Digital Ocean Spaces
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('DO_SPACES_')) {
        i++;
      }
    } else if (trimmedLine.startsWith('DO_SPACES_')) {
      // Pular linhas existentes do Digital Ocean Spaces que não estão na seção
      continue;
    } else {
      updatedLines.push(line);
    }
  }

  // Se não encontrou a seção, adicionar no final
  if (!doSectionFound) {
    updatedLines.push('');
    updatedLines.push('# Digital Ocean Spaces Configuration');
    updatedLines.push(`DO_SPACES_REGION=${isExample ? credentials.region : credentials.region}`);
    updatedLines.push(`DO_SPACES_ENDPOINT=${isExample ? credentials.endpoint : credentials.endpoint}`);
    updatedLines.push(`DO_SPACES_ACCESS_KEY_ID=${isExample ? 'your_access_key_id_here' : credentials.accessKeyId}`);
    updatedLines.push(`DO_SPACES_SECRET_ACCESS_KEY=${isExample ? 'your_secret_access_key_here' : credentials.secretAccessKey}`);
    updatedLines.push(`DO_SPACES_BUCKET_NAME=${isExample ? 'supersquad' : credentials.bucketName}`);
  }

  return updatedLines.join('\n');
}

// Executar o script
if (require.main === module) {
  copyDigitalOceanCredentials().catch(console.error);
}
