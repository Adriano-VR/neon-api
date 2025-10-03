#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedAgents } from '../basic/agents';
import { seedBilling } from '../basic/billing';
import { seedFlows } from '../basic/flows';

const prisma = new PrismaClient();

export const seedDaniloGomesWorkspace = async (workspaceId: string, profile: any) => {
  console.log('👤 [Danilo] Iniciando seed do workspace Danilo Gomes...');

  try {
    // 1. Seed Contacts
    // console.log('📞 [Danilo] Criando contatos...');
    // await seedContacts(workspaceId, profile.name);
    // console.log('✅ [Danilo] Contatos criados!');

    // 2. Seed Flows
    console.log('🔄 [Danilo] Criando fluxos...');
    await seedFlows(workspaceId, profile);
    console.log('✅ [Danilo] Fluxos criados!');

    // 3. Seed Agents
    console.log('🤖 [Danilo] Criando agentes...');
    await seedAgents(workspaceId, profile);
    console.log('✅ [Danilo] Agentes criados!');

    // 4. Seed Billing (Plano Plus - R$ 29,00)
    console.log('💳 [Danilo] Criando assinatura Plus...');
    await seedBilling(workspaceId, profile);
    console.log('✅ [Danilo] Assinatura Plus criada!');

    console.log('🎉 [Danilo] Seed do workspace Danilo Gomes concluído com sucesso!');

    return {
      workspaceId,
      contacts: 0,
      flows: 1,
      agents: 1,
      billing: 'Plus (R$ 29,00)'
    };
  } catch (error) {
    console.error('❌ [Danilo] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}


