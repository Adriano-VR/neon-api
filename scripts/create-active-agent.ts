#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createActiveAgent() {
  console.log('🔧 Criando agente ativo para teste...');

  try {
    // Buscar o workspace do Pedro
    const workspace = await prisma.workspace.findFirst({
      where: {
        members: {
          some: {
            profile: {
              email: 'pedro@supersquad.com'
            }
          }
        }
      }
    });

    if (!workspace) {
      console.log('❌ Workspace do Pedro não encontrado');
      return;
    }

    // Buscar um modelo disponível
    const model = await prisma.model.findFirst({
      where: {
        app: {
          slug: 'openai'
        }
      }
    });

    if (!model) {
      console.log('❌ Modelo OpenAI não encontrado');
      return;
    }

    // Criar agente ativo
    const activeAgent = await prisma.agent.create({
      data: {
        name: 'Assistente Ativo',
        slug: 'assistente-ativo',
        instructions: 'Sou um assistente ativo para testes.',
        description: 'Agente criado para testar funcionalidades de status',
        workspaceId: workspace.id,
        currentModelId: model.id,
        status: 'active',
        is_published: true,
        createdById: workspace.createdById
      }
    });

    console.log(`✅ Agente ativo criado:`);
    console.log(`   Nome: ${activeAgent.name}`);
    console.log(`   Status: ${activeAgent.status}`);
    console.log(`   is_published: ${activeAgent.is_published}`);
    console.log(`   Workspace: ${workspace.name}`);

    // Mostrar todos os agentes do Pedro
    const allAgents = await prisma.agent.findMany({
      where: {
        workspaceId: workspace.id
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
    console.error('❌ Erro ao criar agente:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
createActiveAgent()
  .catch((error) => {
    console.error('❌ Erro crítico:', error);
    process.exit(1);
  });
