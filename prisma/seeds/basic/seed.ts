#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedProviders } from './providers-and-models';
import { seedMcpServers } from './mcp-servers';
import { seedPlans } from './plans';
import { seedSalesFlow } from './sales-flow';
import { seedSubscriptions } from './subscriptions';
import { seedUsers, runCompleteSeed } from './users';
import { seedWorkspaces } from './workspaces';
import { seedContacts } from './contacts';
import { seedFlows } from './flows';
import { seedProjects } from './projects';
import {
  seedAgents,
  seedSupersquadAgents,
  seedGenieAgent,
  seedSupervisorComercial,
} from './agents';
import { seedTasks } from './tasks';
import { seedBilling } from './billing';
import { seedOrganization } from './organization';
import { seedTags } from './tags';

const prisma = new PrismaClient();

async function seedBasic() {
  console.log('🌱 [Basic Seed] Iniciando execução do seed básico...\n');

  // Verificar se deve executar o seed completo com workspaces personalizados
  if (process.env.SEED_COMPLETE === 'true') {
    console.log('🚀 [Complete Seed] Executando seed completo com workspaces personalizados...\n');
    try {
      const result = await runCompleteSeed();
      console.log('🎉 [Complete Seed] Seed completo executado com sucesso!');
      console.log(`📊 Resumo:`);
      console.log(`   - ${result.profiles.length} usuários`);
      console.log(`   - ${result.workspaces.length} workspaces`);
      console.log(`   - ${result.agents.length} agentes`);
      console.log(`   - ${result.tasks.length} tasks`);
      return;
    } catch (error) {
      console.error('❌ [Complete Seed] Erro durante a execução:', error);
      throw error;
    }
  }

  try {
    // 1. Seed Apps primeiro
    console.log('📱 Criando providers básicos...');
    await seedProviders();

    // 2. Seed Plans (produtos e preços)
    console.log('💳 Criando planos de billing...');
    await seedPlans();

    // 3. Seed Profiles para usuários do Supabase com autenticação
    console.log('👥 Criando usuários autenticados no Supabase...');
    const createdProfiles = await seedUsers();
    console.log('👥 Usuários autenticados criados:', createdProfiles.length);

    // 3. Seed Organization
    console.log('🏢 Criando organização de exemplo...');
    const organization = await seedOrganization(createdProfiles[0].id);
    console.log(`✅ Organização criada: ${organization.name}`);

    // 4. Seed Workspaces para todos os usuários
    console.log('🏢 Criando workspaces para todos os usuários...');
    const createdWorkspaces = await seedWorkspaces(createdProfiles);
    console.log(`✅ Workspaces criados: ${createdWorkspaces.length}`);

    // 5. Seed Agents para o workspace Supersquad
    console.log('🤖 Criando agentes para o workspace Supersquad...');
    try {
      // Primeiro criar os agentes especializados
      const supersquadWorkspace = createdWorkspaces.find(
        (w) => w.slug === 'supersquad',
      );
      if (supersquadWorkspace) {
        console.log('🤖 Criando agentes especializados...');
        await seedSupersquadAgents(
          supersquadWorkspace.id,
          createdProfiles[0].id,
        );
        console.log('✅ Agentes especializados criados com sucesso!');

        // Criar o agente Genie e configurar subagentes
        console.log('🧞‍♂️ Criando agente Genie...');
        await seedGenieAgent(supersquadWorkspace.id, createdProfiles[0].id);
        console.log('✅ Agente Genie criado com sucesso!');

        // Criar o Supervisor Comercial e configurar subagentes
        console.log('💼 Criando Supervisor Comercial...');
        await seedSupervisorComercial(
          supersquadWorkspace.id,
          createdProfiles[0].id,
        );
        console.log('✅ Supervisor Comercial criado com sucesso!');
      }
    } catch (error) {
      console.error('❌ Erro ao criar agentes:', error);
    }

    // 6. Seed Projects para o workspace Supersquad (ANTES das tasks!)
    console.log('📋 Criando projects para o workspace Supersquad...');
    try {
      await seedProjects(createdWorkspaces);
      console.log('✅ Projects criados com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao criar projects:', error);
    }

    // 7. Seed Tasks para o workspace Supersquad (DEPOIS dos projects!)
    console.log('📋 Criando tasks para o workspace Supersquad...');
    try {
      await seedTasks(createdWorkspaces, createdProfiles);
      console.log('✅ Tasks criadas com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao criar tasks:', error);
    }

    // 8. Seed Tags para o workspace Supersquad
    console.log('🏷️ Criando tags para o workspace Supersquad...');
    try {
      await seedTags(createdWorkspaces);
      console.log('✅ Tags criadas com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao criar tags:', error);
    }

    // 9. Seed MCP Servers para o workspace Supersquad
    console.log('🚀 Criando MCP Servers para o workspace Supersquad...');
    try {
      await seedMcpServers(createdWorkspaces);
      console.log('✅ MCP Servers criados com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao criar MCP Servers:', error);
    }

    // 10. Seed outros elementos para cada usuário
    console.log('🏢 Criando elementos adicionais para cada usuário...');
    for (const profile of createdProfiles) {
      console.log(`\n📋 Processando usuário: ${profile.name}`);

      // Encontrar workspace individual do usuário
      const userWorkspace = createdWorkspaces.find(
        (w) => w.name === `Workspace do ${profile.name.split(' ')[0]}`,
      );

      if (userWorkspace) {
        // Criar Contacts para o workspace individual
        console.log(`📞 Criando contatos para ${profile.name}...`);
        await seedContacts(userWorkspace.id, profile.name);

        // Criar Flows para o workspace individual
        console.log(`🔄 Criando fluxos para ${profile.name}...`);
        await seedFlows(userWorkspace.id, profile);

        // Criar Agents para o workspace individual
        console.log(`🤖 Criando agentes para ${profile.name}...`);
        await seedAgents(userWorkspace.id, profile);

        // Criar Billing para o workspace individual
        console.log(`💳 Criando assinatura para ${profile.name}...`);
        await seedBilling(userWorkspace.id, profile);

        console.log(`✅ Concluído para ${profile.name}\n`);
      }
    }

    // 11. Executar seed de subscriptions reais do Stripe
    console.log('\n💳 Executando seed de subscriptions reais do Stripe...');
    try {
      await seedSubscriptions();
      console.log('✅ Subscriptions reais criadas com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao criar subscriptions reais:', error);
      console.log('ℹ️ Continuando com apenas subscriptions de seed...');
    }

    console.log(
      '\n🎉 [Basic Seed] Todos os seeds foram executados com sucesso!',
    );
    console.log('\n🔑 Credenciais de acesso:');
    createdProfiles.forEach((profile) => {
      console.log(`   👤 ${profile.name}: ${profile.email} / 123456`);
    });
    console.log('\n📊 Resumo do que foi criado:');
    console.log('   • 5 Profiles com workspaces completos');
    console.log('   • 1 Workspace compartilhado "Supersquad"');
    console.log('   • 5 Workspaces individuais (1 por usuário)');
    console.log('   • 15+ Contacts (3 por workspace individual)');
    console.log('   • 1 Flow (Fluxo de Vendas para Pedro)');
    console.log(
      '   • 7 MCP Servers (Supersquad, Google Calendar, Gmail, Brave, WhatsApp API, Instagram, AnyCrawl, UPS)',
    );
    console.log('   • 5 Projects com stages no workspace Supersquad');
    console.log(
      '   • 12+ Agents (1 pessoal por workspace + 7 especializados no Supersquad)',
    );
    console.log('   • 20+ Tasks organizadas por projeto e estágio');
    console.log(
      '   • 10 Tasks de Follow-up WhatsApp estruturadas por estágio de venda',
    );
    console.log('   • 3 Billing Plans (Básico, Profissional, Enterprise)');
    console.log('   • 5 Billing Subscriptions (1 por workspace)');
    console.log('   • 5 Billing Accounts (1 por workspace)');
    console.log('   • 5 Service Status (1 por workspace)');
    console.log('   • 5 Billing Invoices (1 por workspace)');
    console.log('   • 5 Billing Transactions (1 por workspace)');
    console.log('   • 1 Organization');
    console.log('   • 10 Tags para o workspace Supersquad');
    console.log('   • Apps e Models básicos');
    console.log('   • Subscriptions reais do Stripe (se configurado)');
    console.log('\n💳 Planos atribuídos:');
    console.log('   • Marco Sulzbacher: Plano Pro (R$ 99,00)');
    console.log('   • Thiago Gois: Plano Plus (R$ 29,00)');
    console.log('   • Victor Santos: Plano Pro (R$ 99,00)');
    console.log('   • Danilo Gomes: Plano Plus (R$ 29,00)');
    console.log('   • Adriano Vargas: Plano Plus (R$ 29,00)');
  } catch (error) {
    console.error('💥 [Basic Seed] Erro durante a execução:', error);
    throw error;
  }
}

seedBasic()
  .then(async () => {
    await prisma.$disconnect();
    console.log('🔌 [Basic Seed] Conexão com o banco de dados fechada');
  })
  .catch(async (e) => {
    console.error('💥 [Basic Seed] Erro durante a execução:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
