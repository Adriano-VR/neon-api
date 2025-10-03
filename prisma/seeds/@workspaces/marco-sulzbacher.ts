#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedContacts } from '../basic/contacts';
import { seedFlows } from '../basic/flows';
import { seedAgents } from '../basic/agents';
import { seedBilling } from '../basic/billing';

const prisma = new PrismaClient();

export const seedMarcoSulzbacherWorkspace = async (workspaceId: string, profile: any) => {
  console.log('👤 [Marco] Iniciando seed do workspace Marco Sulzbacher...');

  try {
    // 1. Seed Contacts
    console.log('📞 [Marco] Criando contatos...');
    await seedContacts(workspaceId, profile.name);
    console.log('✅ [Marco] Contatos criados!');

    // 2. Seed Flows
    console.log('🔄 [Marco] Criando fluxos...');
    await seedFlows(workspaceId, profile);
    console.log('✅ [Marco] Fluxos criados!');

    // 3. Seed Agents
    console.log('🤖 [Marco] Criando agentes...');
    await seedAgents(workspaceId, profile);
    console.log('✅ [Marco] Agentes criados!');

    // 4. Seed Billing (Plano Pro - R$ 99,00)
    console.log('💳 [Marco] Criando assinatura Pro...');
    await seedBilling(workspaceId, profile);
    console.log('✅ [Marco] Assinatura Pro criada!');

    console.log('🎉 [Marco] Seed do workspace Marco Sulzbacher concluído com sucesso!');
    
    return {
      workspaceId,
      contacts: 3,
      flows: 1,
      agents: 1,
      billing: 'Pro (R$ 99,00)'
    };
  } catch (error) {
    console.error('❌ [Marco] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}


