#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedSupersquadWorkspace } from './supersquad';
import { seedMarcoSulzbacherWorkspace } from './marco-sulzbacher';
import { seedThiagoGoisWorkspace } from './thiago-gois';
import { seedDaniloGomesWorkspace } from './danilo-gomes';
import { seedAdrianoVargasWorkspace } from './adriano-vargas';
import { seedUpsWorkspace } from './ups';
import { seedFreespiritWorkspace } from './freespirit';
import { seedMenteSeguraWorkspace } from './mentesegura';

const prisma = new PrismaClient();

export const seedAllWorkspaces = async (workspaces: any[], profiles: any[]) => {
  console.log('🏢 [Workspaces] Iniciando seed de todos os workspaces...\n');

  const results = {
    supersquad: null,
    ups: null,
    freespirit: null,
    mentesegura: null,
    individual: []
  };

  try {
    // 1. Seed workspace Supersquad (compartilhado)
    const supersquadWorkspace = workspaces.find(w => w.slug === 'supersquad');
    if (supersquadWorkspace) {
      console.log('🚀 [Workspaces] Processando workspace Supersquad...');
      results.supersquad = await seedSupersquadWorkspace(
        supersquadWorkspace.id,
        profiles[0].id, // Marco como criador
        profiles
      );
      console.log('✅ [Workspaces] Workspace Supersquad processado!\n');
    }

    // 2. Seed workspace UPS (compartilhado)
    const upsWorkspace = workspaces.find(w => w.slug === 'ups');
    if (upsWorkspace) {
      console.log('📦 [Workspaces] Processando workspace UPS...');
      results.ups = await seedUpsWorkspace(upsWorkspace.id, profiles);
      console.log('✅ [Workspaces] Workspace UPS processado!\n');
    }

    // 3. Seed workspace Freespirit (compartilhado)
    const freespiritWorkspace = workspaces.find(w => w.slug === 'freespirit');
    if (freespiritWorkspace) {
      console.log('🌟 [Workspaces] Processando workspace Freespirit...');
      results.freespirit = await seedFreespiritWorkspace(freespiritWorkspace.id, profiles);
      console.log('✅ [Workspaces] Workspace Freespirit processado!\n');
    }

    // 4. Seed workspace MenteSegura (compartilhado)
    const menteseguraWorkspace = workspaces.find(w => w.slug === 'mentesegura');
    if (menteseguraWorkspace) {
      console.log('🧠 [Workspaces] Processando workspace MenteSegura...');
      results.mentesegura = await seedMenteSeguraWorkspace(menteseguraWorkspace.id, profiles);
      console.log('✅ [Workspaces] Workspace MenteSegura processado!\n');
    }

    // 5. Seed workspaces individuais
    for (const profile of profiles) {
      const userWorkspace = workspaces.find(
        w => w.name === `Workspace do ${profile.name.split(' ')[0]}`
      );

      if (userWorkspace) {
        console.log(`👤 [Workspaces] Processando workspace de ${profile.name}...`);
        
        let workspaceResult = null;
        
        switch (profile.username) {
          case 'marco-sulzbacher':
            workspaceResult = await seedMarcoSulzbacherWorkspace(userWorkspace.id, profile);
            break;
          case 'thiago-gois':
            workspaceResult = await seedThiagoGoisWorkspace(userWorkspace.id, profile);
            break;
          case 'victor-santos':
            workspaceResult = await seedVictorSantosWorkspace(userWorkspace.id, profile);
            break;
          case 'danilo-gomes':
            workspaceResult = await seedDaniloGomesWorkspace(userWorkspace.id, profile);
            break;
          case 'adriano-vargas':
            workspaceResult = await seedAdrianoVargasWorkspace(userWorkspace.id, profile);
            break;
          default:
            console.log(`⚠️ [Workspaces] Usuário ${profile.name} não tem seed específico, pulando...`);
            continue;
        }

        if (workspaceResult) {
          results.individual.push({
            user: profile.name,
            ...workspaceResult
          });
          console.log(`✅ [Workspaces] Workspace de ${profile.name} processado!\n`);
        }
      }
    }

    console.log('🎉 [Workspaces] Todos os workspaces foram processados com sucesso!');
    
    // Resumo dos resultados
    console.log('\n📊 [Workspaces] Resumo dos seeds executados:');
    console.log(`   🚀 Supersquad: ${results.supersquad ? '✅ Concluído' : '❌ Não encontrado'}`);
    console.log(`   📦 UPS: ${results.ups ? '✅ Concluído' : '❌ Não encontrado'}`);
    console.log(`   🌟 Freespirit: ${results.freespirit ? '✅ Concluído' : '❌ Não encontrado'}`);
    console.log(`   🧠 MenteSegura: ${results.mentesegura ? '✅ Concluído' : '❌ Não encontrado'}`);
    console.log(`   👥 Workspaces individuais: ${results.individual.length} processados`);
    
    if (results.supersquad) {
      console.log(`      🚀 Supersquad: ${results.supersquad.agents} agentes, ${results.supersquad.projects} projetos, ${results.supersquad.tasks} tasks, ${results.supersquad.mcpServers} MCP servers`);
    }
    if (results.ups) {
      console.log(`      📦 UPS: ${results.ups.agents} agentes, ${results.ups.projects} projetos, ${results.ups.tasks} tasks, ${results.ups.billing}, criado por ${results.ups.createdBy}`);
    }
    if (results.freespirit) {
      console.log(`      🌟 Freespirit: ${results.freespirit.agents} agentes, ${results.freespirit.projects} projetos, ${results.freespirit.tasks} tasks, ${results.freespirit.billing}, criado por ${results.freespirit.createdBy}`);
    }
    if (results.mentesegura) {
      console.log(`      🧠 MenteSegura: ${results.mentesegura.agents} agentes, ${results.mentesegura.projects} projetos, ${results.mentesegura.tasks} tasks, ${results.mentesegura.billing}, criado por ${results.mentesegura.createdBy}`);
    }
    
    results.individual.forEach(ws => {
      console.log(`      👤 ${ws.user}: ${ws.contacts} contatos, ${ws.flows} fluxos, ${ws.agents} agentes, ${ws.billing}`);
    });

    return results;
  } catch (error) {
    console.error('❌ [Workspaces] Erro durante o seed dos workspaces:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
