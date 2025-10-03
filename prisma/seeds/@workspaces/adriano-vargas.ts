#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedContacts } from '../basic/contacts';
import { seedFlows } from '../basic/flows';
import { seedAgents } from '../basic/agents';
import { seedBilling } from '../basic/billing';

const prisma = new PrismaClient();

export const seedAdrianoVargasWorkspace = async (workspaceId: string, profile: any) => {
  console.log('👤 [Adriano] Iniciando seed do workspace Adriano Vargas...');

  try {
    // 1. Seed Contacts
    console.log('📞 [Adriano] Criando contatos...');
    await seedContacts(workspaceId, profile.name);
    console.log('✅ [Adriano] Contatos criados!');

    // 2. Seed Flows
    console.log('🔄 [Adriano] Criando fluxos...');
    await seedFlows(workspaceId, profile);
    console.log('✅ [Adriano] Fluxos criados!');

    // 3. Seed Agents
    console.log('🤖 [Adriano] Criando agentes...');
    await seedAgents(workspaceId, profile);
    console.log('✅ [Adriano] Agentes criados!');

    // 4. Seed Billing (Plano Plus - R$ 29,00)
    console.log('💳 [Adriano] Criando assinatura Plus...');
    await seedBilling(workspaceId, profile);
    console.log('✅ [Adriano] Assinatura Plus criada!');

    console.log('🎉 [Adriano] Seed do workspace Adriano Vargas concluído com sucesso!');
    
    return {
      workspaceId,
      contacts: 3,
      flows: 1,
      agents: 1,
      billing: 'Plus (R$ 29,00)'
    };
  } catch (error) {
    console.error('❌ [Adriano] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}


