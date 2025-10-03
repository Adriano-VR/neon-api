#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedContacts } from '../basic/contacts';
import { seedFlows } from '../basic/flows';
import { seedAgents } from '../basic/agents';
import { seedBilling } from '../basic/billing';

const prisma = new PrismaClient();

export const seedThiagoGoisWorkspace = async (workspaceId: string, profile: any) => {
  console.log('👤 [Thiago] Iniciando seed do workspace Thiago Gois...');

  try {
    // 1. Seed Contacts
    console.log('📞 [Thiago] Criando contatos...');
    await seedContacts(workspaceId, profile.name);
    console.log('✅ [Thiago] Contatos criados!');

    // 2. Seed Flows
    console.log('🔄 [Thiago] Criando fluxos...');
    await seedFlows(workspaceId, profile);
    console.log('✅ [Thiago] Fluxos criados!');

    // 3. Seed Agents
    console.log('🤖 [Thiago] Criando agentes...');
    await seedAgents(workspaceId, profile);
    console.log('✅ [Thiago] Agentes criados!');

    // 4. Seed Billing (Plano Plus - R$ 29,00)
    console.log('💳 [Thiago] Criando assinatura Plus...');
    await seedBilling(workspaceId, profile);
    console.log('✅ [Thiago] Assinatura Plus criada!');

    console.log('🎉 [Thiago] Seed do workspace Thiago Gois concluído com sucesso!');
    
    return {
      workspaceId,
      contacts: 3,
      flows: 1,
      agents: 1,
      billing: 'Plus (R$ 29,00)'
    };
  } catch (error) {
    console.error('❌ [Thiago] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}


