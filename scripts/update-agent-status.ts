#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateAgentStatus() {
  console.log('🔧 Atualizando status de agentes para teste...');

  try {
    // Buscar o primeiro agente do Pedro
    const agent = await prisma.agent.findFirst({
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
      }
    });

    if (!agent) {
      console.log('❌ Nenhum agente encontrado para o Pedro');
      return;
    }

    console.log(`📊 Agente encontrado: ${agent.name} (ID: ${agent.id})`);
    console.log(`📊 Status atual: ${agent.status}`);
    console.log(`📊 is_published: ${agent.is_published}`);

    // Alternar o status para inativo
    const updatedAgent = await prisma.agent.update({
      where: { id: agent.id },
      data: { 
        status: 'inactive',
        is_published: false
      }
    });

    console.log(`✅ Agente atualizado:`);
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
    console.error('❌ Erro ao atualizar agente:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
updateAgentStatus()
  .catch((error) => {
    console.error('❌ Erro crítico:', error);
    process.exit(1);
  });
