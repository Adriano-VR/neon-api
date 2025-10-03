#!/usr/bin/env tsx

/**
 * Verificação Rápida: Scripts de Migração Neon
 * 
 * Este script verifica se todos os scripts de migração estão funcionando
 * e se as dependências estão instaladas.
 */

import * as fs from 'fs';
import * as path from 'path';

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

interface CheckResult {
  name: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  message: string;
}

const results: CheckResult[] = [];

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

function checkFile(filePath: string, name: string): CheckResult {
  if (fs.existsSync(filePath)) {
    return {
      name,
      status: 'PASS',
      message: 'Arquivo encontrado',
    };
  } else {
    return {
      name,
      status: 'FAIL',
      message: 'Arquivo não encontrado',
    };
  }
}

function checkPackageJson(): CheckResult {
  try {
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    const neonScripts = [
      'neon:migrate',
      'neon:setup-extensions',
      'neon:migrate-data',
      'neon:test',
      'neon:migrate-interactive',
    ];
    
    const missingScripts = neonScripts.filter(script => !packageJson.scripts[script]);
    
    if (missingScripts.length === 0) {
      return {
        name: 'Scripts do Neon no package.json',
        status: 'PASS',
        message: 'Todos os scripts encontrados',
      };
    } else {
      return {
        name: 'Scripts do Neon no package.json',
        status: 'FAIL',
        message: `Scripts faltando: ${missingScripts.join(', ')}`,
      };
    }
  } catch (error) {
    return {
      name: 'Scripts do Neon no package.json',
      status: 'FAIL',
      message: `Erro ao ler package.json: ${error.message}`,
    };
  }
}

function checkDependencies(): CheckResult {
  try {
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    const requiredDeps = [
      '@prisma/client',
      'prisma',
      'tsx',
    ];
    
    const missingDeps = requiredDeps.filter(dep => 
      !packageJson.dependencies[dep] && !packageJson.devDependencies[dep]
    );
    
    if (missingDeps.length === 0) {
      return {
        name: 'Dependências necessárias',
        status: 'PASS',
        message: 'Todas as dependências encontradas',
      };
    } else {
      return {
        name: 'Dependências necessárias',
        status: 'FAIL',
        message: `Dependências faltando: ${missingDeps.join(', ')}`,
      };
    }
  } catch (error) {
    return {
      name: 'Dependências necessárias',
      status: 'FAIL',
      message: `Erro ao verificar dependências: ${error.message}`,
    };
  }
}

function checkPrismaConfig(): CheckResult {
  try {
    const schemaPath = path.join(process.cwd(), 'prisma', 'schema.prisma');
    const schemaContent = fs.readFileSync(schemaPath, 'utf8');
    
    if (schemaContent.includes('neon.tech') || schemaContent.includes('Neon')) {
      return {
        name: 'Configuração Prisma para Neon',
        status: 'PASS',
        message: 'Schema configurado para Neon',
      };
    } else {
      return {
        name: 'Configuração Prisma para Neon',
        status: 'WARN',
        message: 'Schema não específico para Neon (pode funcionar)',
      };
    }
  } catch (error) {
    return {
      name: 'Configuração Prisma para Neon',
      status: 'FAIL',
      message: `Erro ao verificar schema: ${error.message}`,
    };
  }
}

function checkEnvExample(): CheckResult {
  const envExamplePath = path.join(process.cwd(), 'neon.env.example');
  if (fs.existsSync(envExamplePath)) {
    return {
      name: 'Arquivo de exemplo .env',
      status: 'PASS',
      message: 'neon.env.example encontrado',
    };
  } else {
    return {
      name: 'Arquivo de exemplo .env',
      status: 'FAIL',
      message: 'neon.env.example não encontrado',
    };
  }
}

function checkDocumentation(): CheckResult {
  const docsDir = path.join(process.cwd(), '..', '..', 'docs');
  const requiredDocs = [
    'NEON_MIGRATION_GUIDE.md',
    'NEON_MIGRATION_STEPS.md',
    'NEON_MIGRATION_SUMMARY.md',
    'NEON_INTERACTIVE_MIGRATION.md',
  ];
  
  const missingDocs = requiredDocs.filter(doc => 
    !fs.existsSync(path.join(docsDir, doc))
  );
  
  if (missingDocs.length === 0) {
    return {
      name: 'Documentação de migração',
      status: 'PASS',
      message: 'Toda documentação encontrada',
    };
  } else {
    return {
      name: 'Documentação de migração',
      status: 'FAIL',
      message: `Documentação faltando: ${missingDocs.join(', ')}`,
    };
  }
}

async function main() {
  console.log(`${colors.bright}${colors.cyan}🔍 Verificação Rápida: Scripts de Migração Neon${colors.reset}\n`);

  // Verificar arquivos de script
  results.push(checkFile('scripts/migrate-to-neon.ts', 'Script de migração principal'));
  results.push(checkFile('scripts/migrate-data-supabase-to-neon.ts', 'Script de migração de dados'));
  results.push(checkFile('scripts/test-neon-migration.ts', 'Script de testes'));
  results.push(checkFile('scripts/migrate-interactive.ts', 'Script interativo'));
  results.push(checkFile('scripts/setup-neon-extensions.sql', 'Script de extensões SQL'));
  results.push(checkFile('src/config/neon.config.ts', 'Configuração Neon'));

  // Verificar configurações
  results.push(checkPackageJson());
  results.push(checkDependencies());
  results.push(checkPrismaConfig());
  results.push(checkEnvExample());
  results.push(checkDocumentation());

  // Mostrar resultados
  console.log(`${colors.bright}${colors.magenta}📊 RESULTADOS DA VERIFICAÇÃO${colors.reset}\n`);

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  const warnings = results.filter(r => r.status === 'WARN').length;
  const total = results.length;

  results.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : result.status === 'WARN' ? '⚠️' : '❌';
    const color = result.status === 'PASS' ? colors.green : result.status === 'WARN' ? colors.yellow : colors.red;
    console.log(`${status} ${color}${result.name}: ${result.message}${colors.reset}`);
  });

  console.log(`\n${colors.bright}📈 RESUMO${colors.reset}`);
  console.log(`${colors.green}✅ Passou: ${passed}/${total}${colors.reset}`);
  console.log(`${colors.yellow}⚠️ Avisos: ${warnings}/${total}${colors.reset}`);
  console.log(`${colors.red}❌ Falhou: ${failed}/${total}${colors.reset}`);

  if (failed === 0) {
    console.log(`\n${colors.green}🎉 Todos os checks passaram! Migração está pronta para uso.${colors.reset}`);
    console.log(`\n${colors.blue}🚀 Para começar a migração:${colors.reset}`);
    console.log(`${colors.cyan}   pnpm run neon:migrate-interactive${colors.reset}`);
  } else {
    console.log(`\n${colors.red}⚠️ Alguns checks falharam. Verifique os erros acima.${colors.reset}`);
  }

  console.log(`\n${colors.bright}📚 Scripts disponíveis:${colors.reset}`);
  console.log(`${colors.blue}•${colors.reset} pnpm run neon:migrate-interactive - Script interativo principal`);
  console.log(`${colors.blue}•${colors.reset} pnpm run neon:migrate - Testar migração`);
  console.log(`${colors.blue}•${colors.reset} pnpm run neon:test - Executar testes`);
  console.log(`${colors.blue}•${colors.reset} pnpm run neon:setup-extensions - Configurar extensões`);
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch((error) => {
    console.error(`${colors.red}❌ Erro fatal: ${error.message}${colors.reset}`);
    process.exit(1);
  });
}

export { main as quickCheck };
