#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedFlows = async (workspaceId: string, profile: any) => {
  console.log(`🔄 Criando fluxos para ${profile.name}...`);

  // Criar apenas 1 flow "Fluxo de Vendas" para o usuário pedro@supersquad.com
  if (profile.email === 'pedro@supersquad.com') {
    const flowData = {
      name: 'Fluxo de Vendas',
      description: 'Fluxo automatizado para qualificação de leads',
      status: 'ACTIVE' as const,
      definition: {
        nodes: [
          { id: '1', type: 'trigger', data: { event: 'new_lead' } },
          { id: '2', type: 'action', data: { action: 'send_welcome' } },
          { id: '3', type: 'condition', data: { condition: 'has_interest' } },
        ],
        edges: [
          { source: '1', target: '2' },
          { source: '2', target: '3' },
        ],
      },
    };

    await prisma.flow.create({
      data: {
        ...flowData,
        workspaceId: workspaceId,
      },
    });
    console.log(`✅ 1 fluxo criado para ${profile.name}`);
  } else {
    console.log(`⏭️ Pulando criação de fluxos para ${profile.name}`);
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
