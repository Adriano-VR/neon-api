#!/usr/bin/env tsx

/**
 * Script de Migração de Dados: Supabase → Neon
 * 
 * Este script migra os dados do Supabase para o Neon,
 * mantendo a integridade referencial e validando os dados.
 */

import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase (origem)
const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Configuração do Neon (destino)
const neonDatabaseUrl = process.env.DATABASE_URL!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: neonDatabaseUrl,
    },
  },
});

interface MigrationStats {
  totalRecords: number;
  migratedRecords: number;
  errors: number;
  tables: Record<string, { total: number; migrated: number; errors: number }>;
}

const stats: MigrationStats = {
  totalRecords: 0,
  migratedRecords: 0,
  errors: 0,
  tables: {},
};

async function migrateTable(
  tableName: string,
  migrationFunction: () => Promise<void>
) {
  console.log(`\n📊 Migrando tabela: ${tableName}`);
  
  try {
    await migrationFunction();
    console.log(`✅ ${tableName} migrada com sucesso!`);
  } catch (error) {
    console.error(`❌ Erro ao migrar ${tableName}:`, error.message);
    stats.errors++;
    stats.tables[tableName] = { total: 0, migrated: 0, errors: 1 };
  }
}

async function migrateWorkspaces() {
  const { data: workspaces, error } = await supabase
    .from('workspaces')
    .select('*');

  if (error) throw error;
  if (!workspaces) return;

  stats.tables.workspaces = { total: workspaces.length, migrated: 0, errors: 0 };
  stats.totalRecords += workspaces.length;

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
      stats.migratedRecords++;
      stats.tables.workspaces.migrated++;
    } catch (error) {
      console.warn(`⚠️ Erro ao migrar workspace ${workspace.id}:`, error.message);
      stats.tables.workspaces.errors++;
    }
  }
}

async function migrateProfiles() {
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*');

  if (error) throw error;
  if (!profiles) return;

  stats.tables.profiles = { total: profiles.length, migrated: 0, errors: 0 };
  stats.totalRecords += profiles.length;

  for (const profile of profiles) {
    try {
      await prisma.profile.create({
        data: {
          id: profile.id,
          role: profile.role,
          name: profile.name,
          profile_picture: profile.profile_picture,
          completed_onboarding: profile.completed_onboarding,
          display_name: profile.display_name,
          email: profile.email,
          gender: profile.gender,
          birth_date: profile.birth_date,
          cpf: profile.cpf,
          whatsapp: profile.whatsapp,
          bio: profile.bio,
          rating: profile.rating,
          email_confirmed: profile.email_confirmed,
          settings: profile.settings,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
          deleted_at: profile.deleted_at,
          username: profile.username,
          workspace_selected_id: profile.workspace_selected_id,
        },
      });
      stats.migratedRecords++;
      stats.tables.profiles.migrated++;
    } catch (error) {
      console.warn(`⚠️ Erro ao migrar profile ${profile.id}:`, error.message);
      stats.tables.profiles.errors++;
    }
  }
}

async function migrateAgents() {
  const { data: agents, error } = await supabase
    .from('agents')
    .select('*');

  if (error) throw error;
  if (!agents) return;

  stats.tables.agents = { total: agents.length, migrated: 0, errors: 0 };
  stats.totalRecords += agents.length;

  for (const agent of agents) {
    try {
      await prisma.agent.create({
        data: {
          id: agent.id,
          name: agent.name,
          description: agent.description,
          instructions: agent.instructions,
          model_id: agent.model_id,
          temperature: agent.temperature,
          max_tokens: agent.max_tokens,
          top_p: agent.top_p,
          frequency_penalty: agent.frequency_penalty,
          presence_penalty: agent.presence_penalty,
          stop_sequences: agent.stop_sequences,
          tools: agent.tools,
          knowledge_base: agent.knowledge_base,
          memory: agent.memory,
          personality: agent.personality,
          avatar: agent.avatar,
          color: agent.color,
          is_active: agent.is_active,
          is_public: agent.is_public,
          created_at: agent.created_at,
          updated_at: agent.updated_at,
          created_by_id: agent.created_by_id,
          workspace_id: agent.workspace_id,
        },
      });
      stats.migratedRecords++;
      stats.tables.agents.migrated++;
    } catch (error) {
      console.warn(`⚠️ Erro ao migrar agent ${agent.id}:`, error.message);
      stats.tables.agents.errors++;
    }
  }
}

async function migrateBillingData() {
  // Migrar BillingAccount
  const { data: billingAccounts, error: baError } = await supabase
    .from('billing_accounts')
    .select('*');

  if (baError) throw baError;
  if (billingAccounts) {
    stats.tables.billing_accounts = { total: billingAccounts.length, migrated: 0, errors: 0 };
    stats.totalRecords += billingAccounts.length;

    for (const account of billingAccounts) {
      try {
        await prisma.billingAccount.create({
          data: {
            id: account.id,
            workspace_id: account.workspace_id,
            stripe_customer_id: account.stripe_customer_id,
            created_at: account.created_at,
            updated_at: account.updated_at,
          },
        });
        stats.migratedRecords++;
        stats.tables.billing_accounts.migrated++;
      } catch (error) {
        console.warn(`⚠️ Erro ao migrar billing account ${account.id}:`, error.message);
        stats.tables.billing_accounts.errors++;
      }
    }
  }

  // Migrar BillingSubscription
  const { data: subscriptions, error: subError } = await supabase
    .from('billing_subscriptions')
    .select('*');

  if (subError) throw subError;
  if (subscriptions) {
    stats.tables.billing_subscriptions = { total: subscriptions.length, migrated: 0, errors: 0 };
    stats.totalRecords += subscriptions.length;

    for (const subscription of subscriptions) {
      try {
        await prisma.billingSubscription.create({
          data: {
            id: subscription.id,
            workspace_id: subscription.workspace_id,
            stripe_subscription_id: subscription.stripe_subscription_id,
            status: subscription.status,
            current_period_start: subscription.current_period_start,
            current_period_end: subscription.current_period_end,
            created_at: subscription.created_at,
            updated_at: subscription.updated_at,
          },
        });
        stats.migratedRecords++;
        stats.tables.billing_subscriptions.migrated++;
      } catch (error) {
        console.warn(`⚠️ Erro ao migrar subscription ${subscription.id}:`, error.message);
        stats.tables.billing_subscriptions.errors++;
      }
    }
  }
}

async function main() {
  console.log('🚀 Iniciando migração de dados: Supabase → Neon\n');

  try {
    // Conectar ao Neon
    console.log('🔗 Conectando ao Neon...');
    await prisma.$connect();
    console.log('✅ Conectado ao Neon!');

    // Verificar conexão com Supabase
    console.log('🔗 Verificando conexão com Supabase...');
    const { data, error } = await supabase.from('workspaces').select('count').limit(1);
    if (error) throw error;
    console.log('✅ Conectado ao Supabase!');

    // Migrar dados em ordem (respeitando dependências)
    await migrateTable('workspaces', migrateWorkspaces);
    await migrateTable('profiles', migrateProfiles);
    await migrateTable('agents', migrateAgents);
    await migrateTable('billing_data', migrateBillingData);

    // Relatório final
    console.log('\n📊 RELATÓRIO DE MIGRAÇÃO');
    console.log('========================');
    console.log(`📈 Total de registros: ${stats.totalRecords}`);
    console.log(`✅ Migrados com sucesso: ${stats.migratedRecords}`);
    console.log(`❌ Erros: ${stats.errors}`);
    console.log(`📊 Taxa de sucesso: ${((stats.migratedRecords / stats.totalRecords) * 100).toFixed(2)}%`);

    console.log('\n📋 Detalhes por tabela:');
    Object.entries(stats.tables).forEach(([table, data]) => {
      console.log(`   ${table}: ${data.migrated}/${data.total} (${data.errors} erros)`);
    });

    console.log('\n🎉 Migração concluída!');
    console.log('\n📝 Próximos passos:');
    console.log('   1. Execute: pnpm prisma db seed');
    console.log('   2. Teste a aplicação');
    console.log('   3. Verifique a integridade dos dados');
    console.log('   4. Configure as variáveis de ambiente do Neon');

  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
}

export { main as migrateDataSupabaseToNeon };



