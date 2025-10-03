#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { seedSupersquadAgents } from '../basic/agents';
import { seedGenieAgent } from '../basic/agents';
import { seedSupervisorComercial } from '../basic/agents';
import { seedProjects } from '../basic/projects';
import { seedTasks } from '../basic/tasks';
import { seedTags } from '../basic/tags';
import { seedMcpServers } from '../basic/mcp-servers';

const prisma = new PrismaClient();

export const seedSupersquadWorkspace = async (workspaceId: string, createdById: string, profiles: any[]) => {
  console.log('🚀 [Supersquad] Iniciando seed do workspace Supersquad...');

  try {
    // 1. Seed Agents especializados
    console.log('🤖 [Supersquad] Criando agentes especializados...');
    await seedSupersquadAgents(workspaceId, createdById);
    console.log('✅ [Supersquad] Agentes especializados criados!');

    // 2. Seed Agente Genie
    console.log('🧞‍♂️ [Supersquad] Criando agente Genie...');
    await seedGenieAgent(workspaceId, createdById);
    console.log('✅ [Supersquad] Agente Genie criado!');

    // 3. Seed Supervisor Comercial
    console.log('💼 [Supersquad] Criando Supervisor Comercial...');
    await seedSupervisorComercial(workspaceId, createdById);
    console.log('✅ [Supersquad] Supervisor Comercial criado!');

    // 4. Seed Projects
    console.log('📋 [Supersquad] Criando projects...');
    const workspaces = [{ id: workspaceId, slug: 'supersquad', name: 'Supersquad', createdById: createdById }];
    await seedProjects(workspaces);
    console.log('✅ [Supersquad] Projects criados!');

    // 5. Seed Tasks
    console.log('📋 [Supersquad] Criando tasks...');
    await seedTasks(workspaces, profiles);
    console.log('✅ [Supersquad] Tasks criadas!');

    // 6. Seed Tags
    console.log('🏷️ [Supersquad] Criando tags...');
    await seedTags(workspaces);
    console.log('✅ [Supersquad] Tags criadas!');

    // 7. Seed MCP Servers
    console.log('🚀 [Supersquad] Criando MCP Servers...');
    await seedMcpServers(workspaces);
    console.log('✅ [Supersquad] MCP Servers criados!');

    console.log('🎉 [Supersquad] Seed do workspace Supersquad concluído com sucesso!');
    
    return {
      workspaceId,
      agents: 7, // Agentes especializados + Genie + Supervisor
      projects: 5,
      tasks: 20,
      tags: 10,
      mcpServers: 7
    };
  } catch (error) {
    console.error('❌ [Supersquad] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}

