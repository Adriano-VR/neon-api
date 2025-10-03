#!/usr/bin/env ts-node

import { execSync } from 'child_process';
import { config } from 'dotenv';
import * as readline from 'readline';

// Carrega as variáveis de ambiente
config();

interface PrismaCommand {
  name: string;
  description: string;
  command: string;
  args?: string[];
}

class PrismaManager {
  private commands: PrismaCommand[] = [
    {
      name: 'generate',
      description: '🔧 Gera o cliente Prisma',
      command: 'pnpm prisma generate',
    },
    {
      name: 'db:push',
      description: '🚀 Sincroniza schema com o banco (sem migrações)',
      command: 'pnpm prisma db push',
    },
    {
      name: 'db:migrate:create',
      description: '📝 Cria migração sem aplicar (desenvolvimento)',
      command: 'pnpm prisma migrate dev --create-only',
    },
    {
      name: 'db:migrate:deploy',
      description: '🚀 Aplica migrações em produção',
      command: 'pnpm prisma migrate deploy',
    },
    {
      name: 'db:reset',
      description: '🔄 Reseta o banco de dados (CUIDADO!)',
      command: 'pnpm prisma migrate reset --skip-seed',
    },
    {
      name: 'db:seed',
      description: '🌱 Executa o seed do banco de dados',
      command: 'pnpm prisma db seed',
    },
    {
      name: 'studio',
      description: '🖥️ Abre o Prisma Studio',
      command: 'pnpm prisma studio',
    },
    {
      name: 'db:migrate:init',
      description: '🎯 Cria migração inicial (resolve drift)',
      command: 'pnpm prisma migrate dev --create-only --name init',
    },
  ];

  constructor() {
    console.log('🎯 Prisma Manager - Comandos Disponíveis\n');
  }

  private logWithEmoji(message: string, emoji: string = 'ℹ️'): void {
    console.log(`${emoji} ${message}`);
  }

  public logError(message: string): void {
    console.log(`❌ ${message}`);
  }

  public logSuccess(message: string): void {
    console.log(`✅ ${message}`);
  }

  public showMenu(): void {
    console.log('🎯 Prisma Manager - Menu Simplificado\n');
    console.log('Escolha uma opção:\n');

    // Comandos principais
    console.log('1. 🔧 Gerar Cliente Prisma');
    console.log('2. 🚀 Sincronizar Schema (db push)');
    console.log('3. 🌱 Executar Seed');
    console.log('4. 🔄 Reset + Seed Completo');
    console.log('5. 🏢 Executar Seeds dos Workspaces');
    console.log('6. 🖥️ Abrir Prisma Studio');
    console.log('7. ❌ Sair\n');
  }

  public async showInteractiveMenu(): Promise<void> {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const askQuestion = (question: string): Promise<string> => {
      return new Promise((resolve) => {
        rl.question(question, resolve);
      });
    };

    while (true) {
      this.showMenu();

      const answer = await askQuestion('Digite o número da opção: ');
      const choice = parseInt(answer);

      switch (choice) {
        case 1:
          await this.executeCommand('generate');
          break;
        case 2:
          await this.executeCommand('db:push');
          break;
        case 3:
          await this.runSeed();
          break;
        case 4:
          await this.resetAndSeed();
          break;
        case 5:
          await this.runWorkspaceSeeds();
          break;
        case 6:
          await this.executeCommand('studio');
          break;
        case 7:
          console.log('👋 Até logo!');
          rl.close();
          return;
        default:
          console.log('❌ Opção inválida! Tente novamente.\n');
          continue;
      }

      const continueAnswer = await askQuestion(
        '\nPressione ENTER para continuar...',
      );
      console.clear();
    }
  }

  public showHelp(): void {
    this.commands.forEach((cmd, index) => {
      console.log(`${index + 1}. ${cmd.name}`);
      console.log(`   ${cmd.description}`);
      console.log(`   Comando: ${cmd.command}\n`);
    });
  }

  public async executeCommand(
    commandName: string,
    args: string[] = [],
  ): Promise<void> {
    const command = this.commands.find((cmd) => cmd.name === commandName);

    if (!command) {
      this.logError(`Comando '${commandName}' não encontrado!`);
      this.showHelp();
      return;
    }

    try {
      this.logWithEmoji(`Executando: ${command.description}`, '🚀');

      // Para o comando de seed, primeiro aplica o schema se necessário
      if (commandName === 'db:seed') {
        this.logWithEmoji('Aplicando schema antes do seed...', '🔄');
        execSync('pnpm prisma db push', {
          stdio: 'inherit',
          cwd: process.cwd(),
          env: { ...process.env },
        });
        
        this.logWithEmoji('Gerando cliente Prisma...', '🔧');
        execSync('pnpm prisma generate', {
          stdio: 'inherit',
          cwd: process.cwd(),
          env: { ...process.env },
        });
      }

      const fullCommand =
        args.length > 0
          ? `${command.command} ${args.join(' ')}`
          : command.command;

      console.log(`📝 Comando: ${fullCommand}\n`);

      const result = execSync(fullCommand, {
        stdio: 'inherit',
        cwd: process.cwd(),
        env: { ...process.env },
      });

      this.logSuccess(`Comando '${commandName}' executado com sucesso!`);
    } catch (error: any) {
      this.logError(`Erro ao executar comando '${commandName}':`);

      // Se for erro de migração com drift, oferece soluções específicas
      if (commandName === 'db:migrate:create' && error.status === 130) {
        console.log('\n⚠️  Problema detectado com migrações!');
        console.log('💡 O banco tem um "drift" - schema não está sincronizado com histórico de migrações.');
        console.log('\n🔧 Opções disponíveis:');
        console.log('   1. Use a opção "Reset + Seed" para resetar completamente');
        console.log('   2. Use a opção "Criar Migração Inicial" para capturar o estado atual');
        console.log('   3. Use "db:push" para sincronizar sem migrações');
      } else {
        console.error(error.message || error);
      }

      // Não sai do programa, apenas retorna
      return;
    }
  }


  public async runSeed(): Promise<void> {
    this.logWithEmoji('🌱 Iniciando processo de seed completo...', '🌱');

    try {
      // Verifica se o schema está válido
      this.logWithEmoji('Validando schema...', '🔍');
      execSync('pnpm prisma validate', { stdio: 'inherit' });

      // Gera o cliente Prisma
      this.logWithEmoji('Gerando cliente Prisma...', '🔧');
      execSync('pnpm prisma generate', { stdio: 'inherit' });

      // Executa o seed completo
      this.logWithEmoji(
        'Executando seed completo (apps, models, agents, workspace, etc.)...',
        '🌱',
      );
      execSync('pnpm prisma db seed', { stdio: 'inherit' });

      // Executa o seed de subscriptions reais
      this.logWithEmoji('Criando subscriptions reais no Stripe...', '💳');
      try {
        execSync('tsx prisma/seeds/basic/subscriptions.ts', {
          stdio: 'inherit',
        });
        this.logSuccess('Subscriptions reais criadas com sucesso! 🎉');
      } catch (error) {
        this.logError('Erro ao criar subscriptions reais (continuando...)');
        console.warn('⚠️ As subscriptions permanecerão como mock/seed');
      }

      // Configurar permissões RLS do VoltAgent
      this.logWithEmoji('Configurando permissões RLS do VoltAgent...', '🔐');
      try {
        execSync('cd ../voltagent && pnpm run setup:permissions', {
          stdio: 'inherit',
        });
        this.logSuccess(
          'Permissões RLS do VoltAgent configuradas com sucesso! 🎉',
        );
      } catch (error) {
        this.logError(
          'Erro ao configurar permissões RLS do VoltAgent (continuando...)',
        );
        console.warn(
          '⚠️ As permissões RLS do VoltAgent não foram configuradas',
        );
      }

      this.logSuccess('Seed completo executado com sucesso! 🎉');
      this.logWithEmoji('🎯 Seed aplicado e VoltAgent configurado!', '🎯');
    } catch (error) {
      this.logError('Erro durante o processo de seed:');
      console.error(error);
      process.exit(1);
    }
  }


  public async resetAndSeed(): Promise<void> {
    this.logWithEmoji('🔄 Iniciando reset e seed completo do banco...', '🔄');

    try {
      // Primeiro, sincroniza o schema com o banco usando db push
      this.logWithEmoji('Sincronizando schema com o banco de dados...', '🔄');
      execSync('pnpm prisma db push', { stdio: 'inherit' });

      // Gera o cliente Prisma
      this.logWithEmoji('Gerando cliente Prisma...', '🔧');
      execSync('pnpm prisma generate', { stdio: 'inherit' });

      // Executa o seed básico
      this.logWithEmoji('Executando seed básico...', '🌱');
      execSync('pnpm prisma db seed', { stdio: 'inherit' });

      // Executa o seed de subscriptions reais
      this.logWithEmoji('Criando subscriptions reais no Stripe...', '💳');
      try {
        execSync('tsx prisma/seeds/basic/subscriptions.ts', {
          stdio: 'inherit',
        });
        this.logSuccess('Subscriptions reais criadas com sucesso! 🎉');
      } catch (error) {
        this.logError('Erro ao criar subscriptions reais (continuando...)');
        console.warn('⚠️ As subscriptions permanecerão como mock/seed');
      }

      // Configurar permissões RLS do VoltAgent
      this.logWithEmoji('Configurando permissões RLS do VoltAgent...', '🔐');
      try {
        execSync('cd ../voltagent && pnpm run setup:permissions', {
          stdio: 'inherit',
        });
        this.logSuccess(
          'Permissões RLS do VoltAgent configuradas com sucesso! 🎉',
        );
      } catch (error) {
        this.logError(
          'Erro ao configurar permissões RLS do VoltAgent (continuando...)',
        );
        console.warn(
          '⚠️ As permissões RLS do VoltAgent não foram configuradas',
        );
      }

      this.logSuccess('Reset e seed completo concluídos com sucesso! 🎉');
      this.logWithEmoji(
        '🎯 Banco de dados sincronizado, seed aplicado e VoltAgent configurado!',
        '🎯',
      );
    } catch (error) {
      this.logError('Erro durante reset e seed:');
      console.error(error);
      process.exit(1);
    }
  }

  public async resetOnly(): Promise<void> {
    this.logWithEmoji('🔄 Iniciando reset do banco de dados (sem seed)...', '🔄');

    try {
      // Sincroniza o schema com o banco usando db push (sem seed)
      this.logWithEmoji('Sincronizando schema com o banco de dados...', '🔄');
      execSync('pnpm prisma db push', { stdio: 'inherit' });

      // Gera o cliente Prisma
      this.logWithEmoji('Gerando cliente Prisma...', '🔧');
      execSync('pnpm prisma generate', { stdio: 'inherit' });

      this.logSuccess('Reset do banco concluído com sucesso! 🎉');
      this.logWithEmoji(
        '🎯 Banco de dados sincronizado e pronto para uso!',
        '🎯',
      );
    } catch (error) {
      this.logError('Erro durante reset do banco:');
      console.error(error);
      process.exit(1);
    }
  }

  public async createInitialMigration(): Promise<void> {
    this.logWithEmoji('🎯 Criando migração inicial para resolver drift...', '🎯');

    try {
      // Primeiro, vamos criar uma migração inicial usando uma abordagem mais direta
      this.logWithEmoji('Criando migração inicial com baseline...', '📝');
      
      // Usa o comando migrate dev com --create-only para criar a migração sem aplicar
      execSync('pnpm prisma migrate dev --create-only --name init', { 
        stdio: 'inherit',
        cwd: process.cwd(),
        env: { ...process.env },
      });

      // Gera o cliente Prisma
      this.logWithEmoji('Gerando cliente Prisma...', '🔧');
      execSync('pnpm prisma generate', { stdio: 'inherit' });

      this.logSuccess('Migração inicial criada com sucesso! 🎉');
      this.logWithEmoji(
        '🎯 Drift resolvido! Agora você pode criar migrações normalmente.',
        '🎯',
      );
    } catch (error: any) {
      this.logError('Erro ao criar migração inicial:');
      console.error(error);
      
      console.log('\n💡 O problema é que o banco tem um "drift" - schema não está sincronizado com histórico de migrações.');
      console.log('\n🔧 Soluções disponíveis:');
      console.log('   1. Use "Reset + Seed" para resetar completamente e começar com migrações');
      console.log('   2. Use "db:push" para continuar sincronizando sem migrações');
      console.log('   3. Use "db:push" + "migrate:init" para migrar gradualmente para migrações');
      
      console.log('\n📋 Recomendação:');
      console.log('   Para resolver definitivamente, use a opção "Reset + Seed" que irá:');
      console.log('   - Resetar o banco completamente');
      console.log('   - Aplicar o schema atual');
      console.log('   - Executar o seed');
      console.log('   - Configurar o VoltAgent');
    }
  }

  public async forceMigrationSetup(): Promise<void> {
    this.logWithEmoji('🚀 Configurando migrações forçadamente...', '🚀');

    try {
      // Primeiro, limpa o banco completamente
      this.logWithEmoji('Limpando banco de dados...', '🧹');
      execSync('pnpm prisma migrate reset --force', { 
        stdio: 'inherit',
        cwd: process.cwd(),
        env: { ...process.env },
      });

      // Aplica o schema
      this.logWithEmoji('Aplicando schema...', '🔄');
      execSync('pnpm prisma db push', { 
        stdio: 'inherit',
        cwd: process.cwd(),
        env: { ...process.env },
      });

      // Cria a migração inicial
      this.logWithEmoji('Criando migração inicial...', '📝');
      execSync('pnpm prisma migrate dev --create-only --name init', { 
        stdio: 'inherit',
        cwd: process.cwd(),
        env: { ...process.env },
      });

      // Marca a migração como aplicada
      this.logWithEmoji('Marcando migração como aplicada...', '✅');
      execSync('pnpm prisma migrate resolve --applied init', { 
        stdio: 'inherit',
        cwd: process.cwd(),
        env: { ...process.env },
      });

      // Gera o cliente Prisma
      this.logWithEmoji('Gerando cliente Prisma...', '🔧');
      execSync('pnpm prisma generate', { stdio: 'inherit' });

      // Executa o seed
      this.logWithEmoji('Executando seed...', '🌱');
      execSync('pnpm prisma db seed', { stdio: 'inherit' });

      this.logSuccess('Migrações configuradas com sucesso! 🎉');
      this.logWithEmoji(
        '🎯 Agora você pode criar migrações normalmente usando o comando "Cria migração sem aplicar"',
        '🎯',
      );
    } catch (error: any) {
      this.logError('Erro ao configurar migrações:');
      console.error(error);
      
      console.log('\n💡 Alternativa: Continue usando "db:push" para sincronizar sem migrações.');
      console.log('   Isso é perfeitamente válido para desenvolvimento.');
    }
  }

  public async runWorkspaceSeeds(): Promise<void> {
    this.logWithEmoji('🏢 Iniciando execução dos seeds dos workspaces...', '🏢');

    try {
      // Verifica se o schema está válido
      this.logWithEmoji('Validando schema...', '🔍');
      execSync('pnpm prisma validate', { stdio: 'inherit' });

      // Gera o cliente Prisma
      this.logWithEmoji('Gerando cliente Prisma...', '🔧');
      execSync('pnpm prisma generate', { stdio: 'inherit' });

      // Executa o seed dos workspaces
      this.logWithEmoji(
        'Executando seeds dos workspaces (Supersquad + individuais)...',
        '🏢',
      );
      execSync('tsx prisma/seeds/@workspaces/run-workspace-seeds.ts', {
        stdio: 'inherit',
      });

      this.logSuccess('Seeds dos workspaces executados com sucesso! 🎉');
      this.logWithEmoji('🎯 Todos os workspaces foram processados!', '🎯');
    } catch (error) {
      this.logError('Erro durante a execução dos seeds dos workspaces:');
      console.error(error);
      process.exit(1);
    }
  }
}

// Função principal
async function main() {
  const prismaManager = new PrismaManager();
  const args = process.argv.slice(2);

  if (args.length === 0) {
    // Mostra menu interativo
    await prismaManager.showInteractiveMenu();
    return;
  }

  const command = args[0];
  const commandArgs = args.slice(1);

  switch (command) {
    case 'help':
      prismaManager.showHelp();
      break;
    case 'generate':
      await prismaManager.executeCommand('generate');
      break;
    case 'db:push':
      await prismaManager.executeCommand('db:push');
      break;
    case 'migrate:create':
      await prismaManager.executeCommand('db:migrate:create', commandArgs);
      break;
    case 'deploy':
      await prismaManager.executeCommand('db:migrate:deploy');
      break;
    case 'reset':
      await prismaManager.executeCommand('db:reset');
      break;
    case 'seed':
      await prismaManager.runSeed();
      break;
    case 'reset-seed':
      await prismaManager.resetAndSeed();
      break;
    case 'reset-only':
      await prismaManager.resetOnly();
      break;
    case 'migrate:init':
      await prismaManager.createInitialMigration();
      break;
    case 'migrate:force':
      await prismaManager.forceMigrationSetup();
      break;
    case 'workspaces':
      await prismaManager.runWorkspaceSeeds();
      break;
    case 'studio':
      await prismaManager.executeCommand('studio');
      break;
    default:
      prismaManager.logError(`Comando '${command}' não reconhecido!`);
      console.log('Use "pnpm run prisma:help" para ver o menu interativo.');
      process.exit(1);
  }
}

// Executa o script
if (require.main === module) {
  main().catch(console.error);
}

export { PrismaManager };
