#!/usr/bin/env ts-node

import { execSync } from 'child_process';

console.log('🌱 Script para executar o seed do Supersquad\n');

// Função para executar comandos
function runCommand(command: string, description: string) {
  console.log(`🔄 ${description}...`);
  try {
    execSync(command, {
      cwd: __dirname,
      stdio: 'inherit',
      encoding: 'utf-8',
    });
    console.log(`✅ ${description} concluído!\n`);
    return true;
  } catch (error) {
    console.error(`❌ Erro ao ${description.toLowerCase()}:`, error);
    return false;
  }
}

// Função principal
async function main(): Promise<void> {
  console.log('📋 Opções disponíveis:');
  console.log('');
  console.log('🌱 SEEDS PRINCIPAIS:');
  console.log('1. Executar seed básico (dados essenciais)');
  console.log('2. Executar seed completo (todos os dados)');
  console.log('3. Executar seed de agentes');
  console.log('4. Executar seed de agents templates');
  console.log('5. Executar seed de apps');
  console.log('6. Executar seed de marketplace');
  console.log('7. Executar seed de contatos frios');
  console.log('8. Executar seed de canais de comunicação');
  console.log('');
  console.log('👥 SEEDS DE USUÁRIOS:');
  console.log('9. Usuários autenticados com Supabase');
  console.log('10. Usuários com workspaces (NOVO)');
  console.log('11. Organizações demo');
  console.log('');
  console.log('🧹 MANUTENÇÃO:');
  console.log('12. Regenerar Prisma Client');
  console.log('13. Sincronizar banco de dados');
  console.log('14. Limpar banco de dados');
  console.log('');
  console.log('0. Sair\n');

  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise<void>((resolve) => {
          rl.question('Escolha uma opção (0-14): ', (answer: string) => {
          switch (answer.trim()) {
              case '1':
                  console.log('\n🚀 Executando seed básico...\n');
                  const success = runCommand(
                      'ts-node basic/seed.ts',
                      'Seed básico'
                  );
                  if (success) {
                      console.log('🎉 Seed básico executado com sucesso!');
                  }
                  break;

              case '2':
                  console.log('\n🚀 Executando seed completo...\n');
                  const successComplete = runCommand(
                      'ts-node complete/seed.ts',
                      'Seed completo'
                  );
                  if (successComplete) {
                      console.log('🎉 Seed completo executado com sucesso!');
                  }
                  break;

              case '3':
                  console.log('\n🚀 Executando seed de agentes...\n');
                  const successAgents = runCommand(
                      'ts-node agents/seed.ts',
                      'Seed de agentes'
                  );
                  if (successAgents) {
                      console.log('🎉 Seed de agentes executado com sucesso!');
                  }
                  break;

              case '4':
                  console.log('\n🚀 Executando seed de agents templates...\n');
                  const successAgentsTemplates = runCommand(
                      'ts-node agents-seed.ts',
                      'Seed de agents templates'
                  );
                  if (successAgentsTemplates) {
                      console.log('🎉 Seed de agents templates executado com sucesso!');
                  }
                  break;

              case '5':
                  console.log('\n🚀 Executando seed de apps...\n');
                  const successApps = runCommand(
                      'ts-node apps-seed.ts',
                      'Seed de apps'
                  );
                  if (successApps) {
                      console.log('🎉 Seed de apps executado com sucesso!');
                  }
                  break;

              case '6':
                  console.log('\n🛒 Executando seed de marketplace...\n');
                  const successMarketplace = runCommand(
                      'ts-node marketplace-seed.ts',
                      'Seed de marketplace'
                  );
                  if (successMarketplace) {
                      console.log('🎉 Seed de marketplace executado com sucesso!');
                  }
                  break;

              case '7':
                  console.log('\n📞 Executando seed de contatos frios...\n');
                  const successRawContacts = runCommand(
                      'ts-node raw-contacts-seed.ts',
                      'Seed de contatos frios'
                  );
                  if (successRawContacts) {
                      console.log('🎉 Seed de contatos frios executado com sucesso!');
                  }
                  break;

              case '8':
                  console.log('\n📞 Executando seed de canais de comunicação...\n');
                  const successChannels = runCommand(
                      'ts-node channels-seed.ts',
                      'Seed de canais de comunicação'
                  );
                  if (successChannels) {
                      console.log('🎉 Seed de canais de comunicação executado com sucesso!');
                  }
                  break;

              case '9':
                  console.log('\n🚀 Executando seed de usuários autenticados...\n');
                  const successUsers = runCommand(
                      'ts-node users/seed.ts',
                      'Seed de usuários autenticados'
                  );
                  if (successUsers) {
                      console.log('🎉 Seed de usuários autenticados executado com sucesso!');
                  }
                  break;

              case '10':
                  console.log('\n🚀 Executando seed de usuários com workspaces...\n');
                  const successUsersWithWorkspaces = runCommand(
                      'ts-node users-with-workspaces.ts',
                      'Seed de usuários com workspaces'
                  );
                  if (successUsersWithWorkspaces) {
                      console.log('🎉 Seed de usuários com workspaces executado com sucesso!');
                  }
                  break;

              case '11':
                  console.log('\n🚀 Executando seed de organizações...\n');
                  const successOrgs = runCommand(
                      'ts-node organizations/seed.ts',
                      'Seed de organizações'
                  );
                  if (successOrgs) {
                      console.log('🎉 Seed de organizações executado com sucesso!');
                  }
                  break;

              case '12':
                  console.log('\n🔧 Regenerando Prisma Client...\n');
                  runCommand(
                      'npx prisma generate',
                      'Geração do Prisma Client'
                  );
                  break;

              case '13':
                  console.log('\n🔍 Sincronizando banco de dados...\n');
                  runCommand(
                      'npx prisma db push',
                      'Sincronização do banco'
                  );
                  break;

              case '14':
                  console.log('\n🗑️ Limpando banco de dados...\n');
                  console.log('⚠️ ATENÇÃO: Esta ação irá apagar todos os dados do banco!');
                  rl.question('Tem certeza que deseja continuar? (s/N): ', (confirm: string) => {
                      if (confirm.toLowerCase() === 's' || confirm.toLowerCase() === 'sim') {
                          runCommand(
                             "npx prisma migrate reset --force",
                             'Limpeza do banco de dados'
                          );
                      } else {
                          console.log('❌ Operação cancelada pelo usuário.');
                      }
                      rl.close();
                      resolve();
                  });
                  return;

              case '0':
                  console.log('\n👋 Saindo...');
                  rl.close();
                  process.exit(0);
                  break;

              default:
                  console.log('\n❌ Opção inválida!');
                  break;
          }

          rl.close();
          resolve();
      });
  });
}

// Executar se chamado diretamente
if (require.main === module) {
    main().catch(console.error);
}

export default main; 