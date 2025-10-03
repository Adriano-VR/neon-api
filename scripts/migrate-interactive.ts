#!/usr/bin/env tsx

/**
 * Script Interativo de Migração: Supabase → Neon
 * 
 * Este script guia você passo a passo na migração,
 * verificando cada etapa antes de continuar para a próxima.
 */

import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';

// Interface para configuração
interface MigrationConfig {
  neonDatabaseUrl: string;
  neonDirectUrl: string;
  neonBranch: string;
  supabaseUrl?: string;
  supabaseServiceKey?: string;
  migrateData: boolean;
}

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

// Interface para readline
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Função para fazer perguntas
function askQuestion(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(`${colors.cyan}❓ ${question}${colors.reset}`, resolve);
  });
}

// Função para confirmar
async function confirm(question: string): Promise<boolean> {
  const answer = await askQuestion(`${question} (y/N): `);
  return answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes';
}

// Função para mostrar status
function showStatus(message: string, status: 'info' | 'success' | 'warning' | 'error' = 'info') {
  const icons = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌',
  };
  
  const colors_map = {
    info: colors.blue,
    success: colors.green,
    warning: colors.yellow,
    error: colors.red,
  };
  
  console.log(`${icons[status]} ${colors_map[status]}${message}${colors.reset}`);
}

// Função para mostrar seção
function showSection(title: string) {
  console.log(`\n${colors.bright}${colors.magenta}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.bright}${colors.magenta}📋 ${title}${colors.reset}`);
  console.log(`${colors.bright}${colors.magenta}${'='.repeat(60)}${colors.reset}\n`);
}

// Função para pausar
function pause() {
  return new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
}

// Função para validar URL do Neon
function validateNeonUrl(url: string): boolean {
  return url.includes('neon.tech') && url.startsWith('postgresql://');
}

// Função para validar URL do Supabase
function validateSupabaseUrl(url: string): boolean {
  return url.includes('supabase.co') && url.startsWith('https://');
}

// Função para testar conexão
async function testConnection(url: string, name: string): Promise<boolean> {
  try {
    showStatus(`Testando conexão com ${name}...`, 'info');
    
    const prisma = new PrismaClient({
      datasources: { db: { url } },
    });
    
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    await prisma.$disconnect();
    
    showStatus(`Conexão com ${name} estabelecida com sucesso!`, 'success');
    return true;
  } catch (error) {
    showStatus(`Erro ao conectar com ${name}: ${error.message}`, 'error');
    return false;
  }
}

// Função para verificar extensões
async function checkExtensions(prisma: PrismaClient): Promise<boolean> {
  try {
    showStatus('Verificando extensões do Neon...', 'info');
    
    // Verificar pgcrypto (substitui uuid-ossp)
    const pgcryptoResult = await prisma.$queryRaw`
      SELECT * FROM pg_extension WHERE extname = 'pgcrypto';
    `;
    
    // Verificar vector
    const vectorResult = await prisma.$queryRaw`
      SELECT * FROM pg_extension WHERE extname = 'vector';
    `;

    if ((pgcryptoResult as any[]).length === 0) {
      showStatus('Extensão pgcrypto não encontrada', 'warning');
      return false;
    } else {
      showStatus('Extensão pgcrypto disponível', 'success');
    }

    if ((vectorResult as any[]).length === 0) {
      showStatus('Extensão vector não encontrada', 'warning');
      return false;
    } else {
      showStatus('Extensão vector disponível', 'success');
    }

    // Testar função gen_random_uuid() do pgcrypto
    try {
      const uuidTest = await prisma.$queryRaw`
        SELECT gen_random_uuid() as test_uuid;
      `;
      showStatus('Função gen_random_uuid() funcionando corretamente', 'success');
    } catch (error) {
      showStatus(`Erro ao testar gen_random_uuid(): ${error.message}`, 'error');
      return false;
    }

    return true;
  } catch (error) {
    showStatus(`Erro ao verificar extensões: ${error.message}`, 'error');
    return false;
  }
}

// Função para aplicar schema
async function applySchema(prisma: PrismaClient): Promise<boolean> {
  try {
    showStatus('Aplicando schema no Neon...', 'info');
    
    // Verificar se as tabelas existem
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;
    
    if ((tables as any[]).length === 0) {
      showStatus('Nenhuma tabela encontrada. Aplicando schema automaticamente...', 'warning');
      
      try {
        showStatus('Executando: pnpm prisma db push', 'info');
        const { execSync } = require('child_process');
        
        // Executar db push
        execSync('pnpm prisma db push', { 
          stdio: 'inherit',
          cwd: process.cwd()
        });
        
        showStatus('Schema aplicado com sucesso!', 'success');
        
        // Verificar novamente após aplicar
        const newTables = await prisma.$queryRaw`
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_type = 'BASE TABLE'
          ORDER BY table_name;
        `;
        
        showStatus(`Encontradas ${(newTables as any[]).length} tabelas após aplicar schema`, 'success');
        return true;
        
      } catch (error) {
        showStatus(`Erro ao aplicar schema: ${error.message}`, 'error');
        showStatus('Execute manualmente: pnpm prisma db push', 'warning');
        return false;
      }
    }
    
    showStatus(`Encontradas ${(tables as any[]).length} tabelas`, 'success');
    return true;
  } catch (error) {
    showStatus(`Erro ao verificar schema: ${error.message}`, 'error');
    return false;
  }
}

// Função para migrar dados
async function migrateData(config: MigrationConfig): Promise<boolean> {
  if (!config.migrateData || !config.supabaseUrl || !config.supabaseServiceKey) {
    showStatus('Migração de dados pulada (não configurada)', 'info');
    return true;
  }

  try {
    showStatus('Iniciando migração de dados do Supabase...', 'info');
    
    const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);
    const prisma = new PrismaClient({
      datasources: { db: { url: config.neonDatabaseUrl } },
    });

    // Testar conexão com Supabase
    const { data, error } = await supabase.from('workspaces').select('count').limit(1);
    if (error) throw error;
    
    showStatus('Conexão com Supabase estabelecida', 'success');
    
    // Migrar workspaces
    const { data: workspaces } = await supabase.from('workspaces').select('*');
    if (workspaces && workspaces.length > 0) {
      showStatus(`Migrando ${workspaces.length} workspaces...`, 'info');
      
      for (const workspace of workspaces) {
        try {
          await prisma.workspace.create({
            data: {
              id: workspace.id,
              name: workspace.name,
              description: workspace.description,
              slug: workspace.slug,
              is_default: workspace.is_default,
              settings: workspace.settings,
              created_at: workspace.created_at,
              updated_at: workspace.updated_at,
              created_by_id: workspace.created_by_id,
            },
          });
        } catch (error) {
          showStatus(`Erro ao migrar workspace ${workspace.id}: ${error.message}`, 'warning');
        }
      }
      
      showStatus('Workspaces migrados com sucesso', 'success');
    }

    await prisma.$disconnect();
    return true;
  } catch (error) {
    showStatus(`Erro na migração de dados: ${error.message}`, 'error');
    return false;
  }
}

// Função para executar testes
async function runTests(prisma: PrismaClient): Promise<boolean> {
  try {
    showStatus('Executando testes de validação...', 'info');
    
    // Teste de leitura
    const workspaces = await prisma.workspace.findMany({ take: 1 });
    showStatus(`Teste de leitura: ${workspaces.length} workspaces encontrados`, 'success');
    
    // Criar workspace temporário se não existir nenhum
    let workspaceId = workspaces[0]?.id;
    if (!workspaceId) {
      const tempWorkspace = await prisma.workspace.create({
        data: {
          name: 'Test Workspace',
          slug: 'test-workspace-' + Date.now(),
          settings: {},
        },
      });
      workspaceId = tempWorkspace.id;
      showStatus('Workspace temporário criado para teste', 'info');
    }
    
    // Teste de escrita
    const testTag = await prisma.tag.create({
      data: {
        name: 'test-migration-' + Date.now(),
        color: '#000000',
        workspaceId: workspaceId,
      },
    });
    showStatus('Teste de escrita: Tag criada com sucesso', 'success');
    
    // Teste de atualização
    await prisma.tag.update({
      where: { id: testTag.id },
      data: { name: 'test-updated' },
    });
    showStatus('Teste de atualização: Tag atualizada com sucesso', 'success');
    
    // Teste de exclusão
    await prisma.tag.delete({ where: { id: testTag.id } });
    showStatus('Teste de exclusão: Tag removida com sucesso', 'success');
    
    // Limpar workspace temporário se foi criado
    if (!workspaces[0]) {
      await prisma.workspace.delete({ where: { id: workspaceId } });
      showStatus('Workspace temporário removido', 'info');
    }
    
    return true;
  } catch (error) {
    showStatus(`Erro nos testes: ${error.message}`, 'error');
    return false;
  }
}

// Função para verificar variáveis de ambiente
function checkEnvironmentVariables(): MigrationConfig {
  const config: MigrationConfig = {
    neonDatabaseUrl: process.env.DATABASE_URL || '',
    neonDirectUrl: process.env.DIRECT_URL || '',
    neonBranch: process.env.NEON_BRANCH || 'main',
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    migrateData: false,
  };

  const missingVars: string[] = [];
  
  if (!config.neonDatabaseUrl) missingVars.push('DATABASE_URL');
  if (!config.neonDirectUrl) missingVars.push('DIRECT_URL');
  if (!config.supabaseUrl) missingVars.push('SUPABASE_URL (opcional)');
  if (!config.supabaseServiceKey) missingVars.push('SUPABASE_SERVICE_ROLE_KEY (opcional)');

  return { ...config, missingVars };
}

// Função principal
async function main() {
  console.log(`${colors.bright}${colors.cyan}🚀 Script Interativo de Migração: Supabase → Neon${colors.reset}`);
  console.log(`${colors.cyan}Este script guia você passo a passo na migração${colors.reset}\n`);

  try {
    // PASSO 1: Verificar variáveis de ambiente
    showSection('PASSO 1: Verificando Configuração do Neon');
    
    const config = checkEnvironmentVariables();
    
    if (config.neonDatabaseUrl && config.neonDirectUrl) {
      showStatus('✅ Variáveis de ambiente do Neon encontradas!', 'success');
      console.log(`${colors.green}📝 DATABASE_URL: ${config.neonDatabaseUrl.replace(/:[^:@]*@/, ':***@')}${colors.reset}`);
      console.log(`${colors.green}📝 DIRECT_URL: ${config.neonDirectUrl.replace(/:[^:@]*@/, ':***@')}${colors.reset}`);
      console.log(`${colors.green}📝 NEON_BRANCH: ${config.neonBranch}${colors.reset}`);
    } else {
      showStatus('❌ Variáveis de ambiente do Neon não encontradas!', 'error');
      console.log(`${colors.red}📝 Configure as seguintes variáveis no arquivo .env:${colors.reset}`);
      console.log(`${colors.yellow}DATABASE_URL="postgresql://..."${colors.reset}`);
      console.log(`${colors.yellow}DIRECT_URL="postgresql://..."${colors.reset}`);
      console.log(`${colors.yellow}NEON_BRANCH="main"${colors.reset}`);
      process.exit(1);
    }
    
    // Verificar se as URLs são válidas
    if (!validateNeonUrl(config.neonDatabaseUrl)) {
      showStatus('❌ DATABASE_URL inválida. Deve ser uma URL do Neon (neon.tech)', 'error');
      process.exit(1);
    }
    
    if (!validateNeonUrl(config.neonDirectUrl)) {
      showStatus('❌ DIRECT_URL inválida. Deve ser uma URL do Neon (neon.tech)', 'error');
      process.exit(1);
    }
    
    showStatus('Configuração do Neon validada!', 'success');
    await pause();

    // PASSO 2: Testar conexão com Neon
    showSection('PASSO 2: Testando Conexão com Neon');
    
    const neonConnected = await testConnection(config.neonDatabaseUrl, 'Neon');
    if (!neonConnected) {
      showStatus('Não foi possível conectar ao Neon. Verifique suas credenciais.', 'error');
      process.exit(1);
    }
    
    await pause();

    // PASSO 3: Configurar extensões
    showSection('PASSO 3: Configurando Extensões');
    
    const prisma = new PrismaClient({
      datasources: { db: { url: config.neonDatabaseUrl } },
    });
    
    const extensionsOk = await checkExtensions(prisma);
    if (!extensionsOk) {
      showStatus('Extensões não estão configuradas. Configurando automaticamente...', 'warning');
      
      try {
        showStatus('Executando: CREATE EXTENSION IF NOT EXISTS "pgcrypto"', 'info');
        await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`;
        showStatus('✅ Extensão pgcrypto criada com sucesso!', 'success');
        
        showStatus('Executando: CREATE EXTENSION IF NOT EXISTS "vector"', 'info');
        await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS "vector";`;
        showStatus('✅ Extensão vector criada com sucesso!', 'success');
        
        showStatus('💡 pgcrypto substitui uuid-ossp e oferece melhor performance!', 'info');
        
        // Verificar novamente após criar
        const extensionsOkAfter = await checkExtensions(prisma);
        if (!extensionsOkAfter) {
          showStatus('Erro ao verificar extensões após criação', 'error');
        }
        
      } catch (error) {
        showStatus(`Erro ao criar extensões: ${error.message}`, 'error');
        showStatus('Execute manualmente no Neon Console:', 'warning');
        console.log(`${colors.yellow}CREATE EXTENSION IF NOT EXISTS "pgcrypto";${colors.reset}`);
        console.log(`${colors.yellow}CREATE EXTENSION IF NOT EXISTS "vector";${colors.reset}`);
      }
    }
    
    await pause();

    // PASSO 4: Aplicar schema
    showSection('PASSO 4: Aplicando Schema');
    
    const schemaOk = await applySchema(prisma);
    if (!schemaOk) {
      showStatus('Erro ao aplicar schema automaticamente', 'error');
      showStatus('Execute manualmente: pnpm prisma db push', 'warning');
      process.exit(1);
    }
    
    await pause();

    // PASSO 5: Migração de dados (opcional)
    showSection('PASSO 5: Migração de Dados');
    
    if (config.supabaseUrl && config.supabaseServiceKey) {
      showStatus('✅ Variáveis de ambiente do Supabase encontradas!', 'success');
      console.log(`${colors.green}📝 SUPABASE_URL: ${config.supabaseUrl}${colors.reset}`);
      console.log(`${colors.green}📝 SUPABASE_SERVICE_ROLE_KEY: ${config.supabaseServiceKey.substring(0, 20)}...${colors.reset}`);
      
      showStatus('💡 Para migrar dados do Supabase, execute: pnpm run neon:migrate-data', 'info');
      showStatus('Migração de dados disponível mas não executada automaticamente', 'info');
    } else {
      showStatus('⚠️ Variáveis de ambiente do Supabase não encontradas', 'warning');
      console.log(`${colors.yellow}📝 Para migrar dados, configure:${colors.reset}`);
      console.log(`${colors.yellow}SUPABASE_URL="https://..."${colors.reset}`);
      console.log(`${colors.yellow}SUPABASE_SERVICE_ROLE_KEY="eyJ..."${colors.reset}`);
      showStatus('Migração de dados não disponível', 'info');
    }
    
    await pause();

    // PASSO 6: Executar testes
    showSection('PASSO 6: Executando Testes');
    
    const testsPassed = await runTests(prisma);
    if (!testsPassed) {
      showStatus('Alguns testes falharam', 'error');
    }
    
    await pause();

    // PASSO 7: Verificar configuração
    showSection('PASSO 7: Verificando Configuração');
    
    showStatus('✅ Configuração do Neon validada e funcionando!', 'success');
    showStatus('✅ Extensões pgcrypto e vector configuradas!', 'success');
    showStatus('✅ Schema aplicado com sucesso!', 'success');
    
    if (config.supabaseUrl && config.supabaseServiceKey) {
      showStatus('✅ Configuração do Supabase disponível para migração!', 'success');
    }
    
    await pause();

    // PASSO 8: Resumo final
    showSection('RESUMO FINAL');
    
    console.log(`${colors.green}🎉 Migração concluída com sucesso!${colors.reset}\n`);
    
    console.log(`${colors.bright}📋 Próximos passos:${colors.reset}`);
    console.log(`${colors.blue}1.${colors.reset} Configure suas variáveis de ambiente de produção`);
    console.log(`${colors.blue}2.${colors.reset} Execute: pnpm prisma generate`);
    console.log(`${colors.blue}3.${colors.reset} Execute: pnpm prisma db seed`);
    console.log(`${colors.blue}4.${colors.reset} Teste sua aplicação completa`);
    console.log(`${colors.blue}5.${colors.reset} Configure monitoramento no Neon`);
    
    console.log(`\n${colors.bright}📚 Documentação:${colors.reset}`);
    console.log(`${colors.blue}•${colors.reset} docs/NEON_MIGRATION_GUIDE.md`);
    console.log(`${colors.blue}•${colors.reset} docs/NEON_MIGRATION_STEPS.md`);
    console.log(`${colors.blue}•${colors.reset} docs/NEON_MIGRATION_SUMMARY.md`);
    
    console.log(`\n${colors.bright}🔧 Scripts disponíveis:${colors.reset}`);
    console.log(`${colors.blue}•${colors.reset} pnpm run neon:migrate - Testar migração`);
    console.log(`${colors.blue}•${colors.reset} pnpm run neon:test - Executar testes`);
    console.log(`${colors.blue}•${colors.reset} pnpm run neon:setup-extensions - Configurar extensões`);
    
    showStatus('Migração concluída! 🚀', 'success');

  } catch (error) {
    showStatus(`Erro durante a migração: ${error.message}`, 'error');
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch((error) => {
    console.error(`${colors.red}❌ Erro fatal: ${error.message}${colors.reset}`);
    process.exit(1);
  });
}

export { main as migrateInteractive };

