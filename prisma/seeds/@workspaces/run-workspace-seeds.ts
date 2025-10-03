#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedAllWorkspaces } from './index';

const prisma = new PrismaClient();

async function main() {
  console.log('🏢 [Workspace Seeds] Iniciando execução dos seeds dos workspaces...\n');

  try {
    // Buscar todos os workspaces existentes
    const workspaces = await prisma.workspace.findMany({
      include: {
        members: {
          include: {
            profile: true
          }
        }
      }
    });

    // Buscar todos os profiles
    const profiles = await prisma.profile.findMany();

    if (workspaces.length === 0) {
      console.log('❌ [Workspace Seeds] Nenhum workspace encontrado!');
      console.log('💡 Execute primeiro o seed básico para criar workspaces.');
      process.exit(1);
    }

    if (profiles.length === 0) {
      console.log('❌ [Workspace Seeds] Nenhum profile encontrado!');
      console.log('💡 Execute primeiro o seed básico para criar profiles.');
      process.exit(1);
    }

    console.log(`📊 [Workspace Seeds] Encontrados ${workspaces.length} workspaces e ${profiles.length} profiles`);

    // Executar seeds dos workspaces
    const results = await seedAllWorkspaces(workspaces, profiles);

    console.log('\n🎉 [Workspace Seeds] Todos os seeds dos workspaces foram executados com sucesso!');
    console.log('\n📊 [Workspace Seeds] Resumo final:');
    console.log(`   🚀 Supersquad: ${results.supersquad ? '✅ Concluído' : '❌ Não processado'}`);
    console.log(`   📦 UPS: ${results.ups ? '✅ Concluído' : '❌ Não processado'}`);
    console.log(`   🌟 Freespirit: ${results.freespirit ? '✅ Concluído' : '❌ Não processado'}`);
    console.log(`   🧠 MenteSegura: ${results.mentesegura ? '✅ Concluído' : '❌ Não processado'}`);
    console.log(`   👥 Workspaces individuais: ${results.individual.length} processados`);
    
    if (results.supersquad) {
      console.log(`      🚀 Supersquad: ${results.supersquad.agents} agentes, ${results.supersquad.projects} projetos, ${results.supersquad.tasks} tasks, ${results.supersquad.mcpServers} MCP servers`);
    }
    if (results.ups) {
      console.log(`      📦 UPS: ${results.ups.agents} agentes, ${results.ups.projects} projetos, ${results.ups.tasks} tasks, ${results.ups.mcpServers} MCP servers, ${results.ups.billing}, criado por ${results.ups.createdBy}`);
    }
    if (results.freespirit) {
      console.log(`      🌟 Freespirit: ${results.freespirit.agents} agentes, ${results.freespirit.projects} projetos, ${results.freespirit.tasks} tasks, ${results.freespirit.mcpServers} MCP servers, ${results.freespirit.billing}, criado por ${results.freespirit.createdBy}`);
    }
    if (results.mentesegura) {
      console.log(`      🧠 MenteSegura: ${results.mentesegura.agents} agentes, ${results.mentesegura.projects} projetos, ${results.mentesegura.tasks} tasks, ${results.mentesegura.mcpServers} MCP servers, ${results.mentesegura.billing}, criado por ${results.mentesegura.createdBy}`);
    }
    
    results.individual.forEach(ws => {
      console.log(`      👤 ${ws.user}: ${ws.contacts} contatos, ${ws.flows} fluxos, ${ws.agents} agentes, ${ws.billing}`);
    });

  } catch (error) {
    console.error('❌ [Workspace Seeds] Erro durante a execução:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error('❌ [Workspace Seeds] Erro crítico na execução:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

