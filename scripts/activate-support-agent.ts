#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function activateSupportAgent() {
  console.log('🔧 Ativando o Suporte ao Cliente...');

  try {
    // Buscar o Suporte ao Cliente
    const agent = await prisma.agent.findFirst({
      where: {
        name: 'Suporte ao Cliente',
        workspace: {
          members: {
            some: {
              profile: {
                email: 'pedro@supersquad.com'
              }
            }
          }
        }
      }
    });

    if (!agent) {
      console.log('❌ Suporte ao Cliente não encontrado');
      return;
    }

    console.log(`📊 Agente encontrado: ${agent.name} (ID: ${agent.id})`);
    console.log(`📊 Status atual: ${agent.status}`);
    console.log(`📊 is_published: ${agent.is_published}`);

    // Ativar o agente
    const updatedAgent = await prisma.agent.update({
      where: { id: agent.id },
      data: { 
        status: 'active',
        is_published: true
      }
    });

    console.log(`✅ Agente ativado:`);
    console.log(`   Nome: ${updatedAgent.name}`);
    console.log(`   Status: ${updatedAgent.status}`);
    console.log(`   is_published: ${updatedAgent.is_published}`);

    // Mostrar todos os agentes do Pedro
    const allAgents = await prisma.agent.findMany({
      where: {
        workspace: {
          members: {
            some: {
              profile: {
                email: 'pedro@supersquad.com'
              }
            }
          }
        }
      },
      include: {
        workspace: true
      }
    });

    console.log('\n📋 Todos os agentes do Pedro:');
    allAgents.forEach((agent, index) => {
      console.log(`${index + 1}. ${agent.name}`);
      console.log(`   Status: ${agent.status}`);
      console.log(`   is_published: ${agent.is_published}`);
      console.log(`   Workspace: ${agent.workspace?.name}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erro ao ativar agente:', error);
  } finally {
    await prisma.$disconnect();
  }
}

activateSupportAgent();
