import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedSquads() {
  console.log('🌱 [SquadsSeed] Iniciando seed de squads...');

  try {
    // Buscar workspaces existentes
    const workspaces = await prisma.workspace.findMany({
      take: 3,
    });

    if (workspaces.length === 0) {
      console.log('⚠️ [SquadsSeed] Nenhum workspace encontrado. Pulando seed de squads.');
      return;
    }

    // Buscar modelos existentes
    const models = await prisma.model.findMany({
      where: {
        isActive: true,
        status: 'published',
      },
      take: 5,
    });

    // Buscar agentes existentes
    const agents = await prisma.agent.findMany({
      where: {
        deletedAt: null,
      },
      take: 10,
    });

    // Buscar usuários existentes
    const users = await prisma.profile.findMany({
      take: 3,
    });

    const squadsData = [
      {
        name: 'Squad de Marketing Digital',
        description: 'Time especializado em estratégias de marketing digital e automação de campanhas',
        workspaceId: workspaces[0]?.id,
        createdById: users[0]?.id,
        mode: 'coordinate',
        modelId: models[0]?.id,
        instructions: 'Você é um time de marketing digital especializado em criar estratégias eficazes. Trabalhem juntos para desenvolver campanhas inovadoras.',
        expectedOutput: 'Estratégia completa de marketing digital com métricas e KPIs',
        successCriteria: 'Campanha com ROI positivo e engajamento acima da média do mercado',
        markdown: true,
        addDatetimeToInstructions: true,
        searchKnowledge: true,
        showToolCalls: true,
        enableAgenticMemory: true,
        reasoning: true,
        reasoningMinSteps: 3,
        reasoningMaxSteps: 8,
        status: 'active',
        isActive: true,
        metadata: {
          category: 'marketing',
          tags: ['digital', 'automation', 'campaigns'],
          priority: 'high',
        },
      },
      {
        name: 'Squad de Desenvolvimento',
        description: 'Time de desenvolvedores focado em criar soluções tecnológicas inovadoras',
        workspaceId: workspaces[0]?.id,
        createdById: users[0]?.id,
        mode: 'collaborate',
        modelId: models[1]?.id,
        instructions: 'Você é um time de desenvolvimento ágil. Colaborem para criar soluções tecnológicas robustas e escaláveis.',
        expectedOutput: 'Solução tecnológica completa com documentação e testes',
        successCriteria: 'Código limpo, bem documentado e com cobertura de testes acima de 80%',
        markdown: true,
        addMemberToolsToSystemMessage: true,
        shareMemberInteractions: true,
        getMemberInformationTool: true,
        showToolCalls: true,
        toolCallLimit: 10,
        enableAgenticMemory: true,
        enableUserMemories: true,
        reasoning: true,
        reasoningMinSteps: 2,
        reasoningMaxSteps: 6,
        status: 'active',
        isActive: true,
        metadata: {
          category: 'development',
          tags: ['coding', 'agile', 'testing'],
          priority: 'medium',
        },
      },
      {
        name: 'Squad de Vendas',
        description: 'Time de vendas focado em aumentar receita e fechar negócios',
        workspaceId: workspaces[1]?.id,
        createdById: users[1]?.id,
        mode: 'route',
        modelId: models[2]?.id,
        instructions: 'Você é um time de vendas de alta performance. Roteiem leads e oportunidades de forma eficiente.',
        expectedOutput: 'Project de vendas organizado com propostas e follow-ups',
        successCriteria: 'Taxa de conversão acima de 25% e tempo médio de fechamento reduzido',
        markdown: false,
        addContext: true,
        enableAgenticContext: true,
        searchKnowledge: true,
        showToolCalls: true,
        enableSessionSummaries: true,
        addSessionSummaryReferences: true,
        status: 'active',
        isActive: true,
        metadata: {
          category: 'sales',
          tags: ['leads', 'project', 'conversion'],
          priority: 'high',
        },
      },
      {
        name: 'Squad de Suporte ao Cliente',
        description: 'Time dedicado ao atendimento e suporte aos clientes',
        workspaceId: workspaces[1]?.id,
        createdById: users[1]?.id,
        mode: 'coordinate',
        modelId: models[3]?.id,
        instructions: 'Você é um time de suporte ao cliente. Coordenem para resolver problemas rapidamente e manter a satisfação do cliente.',
        expectedOutput: 'Resolução completa do problema do cliente com documentação',
        successCriteria: 'Tempo de resolução abaixo de 4 horas e NPS acima de 8',
        markdown: true,
        addDatetimeToInstructions: true,
        addLocationToInstructions: true,
        searchKnowledge: true,
        readTeamHistory: true,
        showToolCalls: true,
        enableAgenticMemory: true,
        enableUserMemories: true,
        addMemoryReferences: true,
        addHistoryToMessages: true,
        numHistoryRuns: 5,
        status: 'active',
        isActive: true,
        metadata: {
          category: 'support',
          tags: ['customer', 'help', 'satisfaction'],
          priority: 'medium',
        },
      },
      {
        name: 'Squad de Análise de Dados',
        description: 'Time de analistas de dados focado em insights e relatórios',
        workspaceId: workspaces[2]?.id,
        createdById: users[2]?.id,
        mode: 'collaborate',
        modelId: models[4]?.id,
        reasoningModelId: models[0]?.id,
        instructions: 'Você é um time de análise de dados. Colaborem para extrair insights valiosos dos dados e criar relatórios acionáveis.',
        expectedOutput: 'Relatório de análise com insights e recomendações',
        successCriteria: 'Insights acionáveis identificados e relatório bem estruturado',
        markdown: true,
        addMemberToolsToSystemMessage: true,
        shareMemberInteractions: true,
        searchKnowledge: true,
        showToolCalls: true,
        useJsonMode: true,
        parseResponse: true,
        reasoning: true,
        reasoningMinSteps: 4,
        reasoningMaxSteps: 12,
        stream: true,
        streamIntermediateSteps: true,
        debugMode: true,
        status: 'active',
        isActive: true,
        metadata: {
          category: 'analytics',
          tags: ['data', 'insights', 'reports'],
          priority: 'medium',
        },
      },
    ];

    // Criar squads
    for (const squadData of squadsData) {
      const existingSquad = await prisma.squad.findFirst({
        where: {
          name: squadData.name,
          workspaceId: squadData.workspaceId,
        },
      });

      if (!existingSquad) {
        const squad = await prisma.squad.create({
          data: squadData,
        });

        console.log(`✅ [SquadsSeed] Squad criado: ${squad.name}`);

        // Adicionar alguns agentes aos squads (se houver agentes disponíveis)
        if (agents.length > 0) {
          const agentsToAdd = agents.slice(0, Math.min(3, agents.length));
          const agentIds = agentsToAdd.map(agent => agent.id);

          await prisma.agent.updateMany({
            where: {
              id: { in: agentIds },
            },
            data: {
              squadId: squad.id,
            },
          });

          console.log(`✅ [SquadsSeed] ${agentIds.length} agentes adicionados ao squad: ${squad.name}`);
        }
      } else {
        console.log(`⚠️ [SquadsSeed] Squad já existe: ${squadData.name}`);
      }
    }

    console.log('🎉 [SquadsSeed] Seed de squads concluído com sucesso!');
  } catch (error) {
    console.error('❌ [SquadsSeed] Erro ao executar seed de squads:', error);
    throw error;
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  seedSquads()
    .then(() => {
      console.log('✅ [SquadsSeed] Seed executado com sucesso');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ [SquadsSeed] Erro no seed:', error);
      process.exit(1);
    });
}
