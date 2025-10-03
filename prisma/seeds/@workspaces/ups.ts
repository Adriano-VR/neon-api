#!/usr/bin/env ts-node

import { PrismaClient, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

// Função para buscar o modelo glm-4.5-flash da ZhipuAI
const getZhipuAIModel = async () => {
  const model = await prisma.model.findFirst({
    where: {
      slug: 'glm-4.5-flash',
      provider: {
        slug: 'zai',
      },
    },
    include: {
      provider: true,
    },
  });

  if (!model) {
    console.warn('⚠️ [UPS] Modelo glm-4.5-flash da ZhipuAI não encontrado. Criando agentes sem modelo específico.');
    return null;
  }

  console.log(`✅ [UPS] Modelo encontrado: ${model.name} (${model.slug}) do provider ${model.provider.name}`);
  return model;
};

export const seedUpsWorkspace = async (workspaceId: string, profiles: any[]) => {
  console.log('📦 [UPS] Iniciando seed do workspace UPS...');

  try {
    // Encontrar o Marco como criador
    const marco = profiles.find(p => p.username === 'marco-sulzbacher');
    if (!marco) {
      throw new Error('Marco não encontrado nos profiles');
    }

    // Buscar o modelo glm-4.5-flash da ZhipuAI
    const zhipuAIModel = await getZhipuAIModel();

    // 1. Seed Agents específicos do UPS
    console.log('🤖 [UPS] Criando agentes...');
    
    const upsAgents = [
      {
        name: 'SDR UPS',
        slug: 'sdr-ups',
        description: 'Sales Development Representative especializado em prospecção de clientes',
        instructions: 'Você é um SDR da UPS. Sua função é prospectar novos clientes, qualificar leads, fazer cold outreach e agendar reuniões com prospects qualificados.',
        category: 'sales',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'sdr',
          capabilities: ['lead_prospecting', 'cold_outreach', 'qualification', 'appointment_setting'],
          personality: 'persuasivo e persistente'
        }
      },
      {
        name: 'Closer UPS',
        slug: 'closer-ups',
        description: 'Especialista em fechamento de vendas e negociação',
        instructions: 'Você é um Closer da UPS. Sua função é conduzir reuniões de vendas, apresentar propostas, negociar contratos e fechar negócios com clientes corporativos.',
        category: 'sales',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'closer',
          capabilities: ['sales_presentation', 'negotiation', 'contract_closing', 'objection_handling'],
          personality: 'persuasivo e consultivo'
        }
      },
      {
        name: 'Social Media UPS',
        slug: 'social-media-ups',
        description: 'Especialista em marketing digital e redes sociais',
        instructions: 'Você é um especialista em Social Media da UPS. Crie conteúdo para redes sociais, gerencie campanhas digitais, interaja com a comunidade e construa a presença online da marca.',
        category: 'marketing',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'social_media',
          capabilities: ['content_creation', 'social_media_management', 'community_engagement', 'brand_building'],
          personality: 'criativo e engajado'
        }
      },
      {
        name: 'Gestor de Tráfego UPS',
        slug: 'gestor-trafego-ups',
        description: 'Especialista em gestão de tráfego pago e campanhas digitais',
        instructions: 'Você é um Gestor de Tráfego da UPS. Otimize campanhas de tráfego pago, gerencie orçamentos de marketing digital, analise métricas de performance e maximize o ROI das campanhas.',
        category: 'marketing',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'traffic_manager',
          capabilities: ['paid_campaigns', 'budget_optimization', 'performance_analysis', 'roi_maximization'],
          personality: 'analítico e estratégico'
        }
      }
    ];

    for (const agentData of upsAgents) {
      await prisma.agent.upsert({
        where: {
          slug_workspaceId: {
            slug: agentData.slug,
            workspaceId: workspaceId,
          },
        },
        update: {},
        create: {
          ...agentData,
          workspaceId: workspaceId,
          createdById: marco.id,
          modelId: zhipuAIModel?.id,
        },
      });
    }
    console.log('✅ [UPS] Agentes criados!');

    // 2. Seed Projects específicos do UPS
    console.log('📋 [UPS] Criando projects...');
    
    const upsProjects = [
      {
        name: 'Funil de Vendas',
        description: 'Gestão do funil de vendas e prospecção de clientes corporativos',
        stages: ['Leads', 'Qualificação', 'Proposta', 'Negociação', 'Fechamento']
      },
      {
        name: 'Suporte',
        description: 'Atendimento ao cliente e suporte técnico especializado',
        stages: ['Recebimento', 'Triagem', 'Atendimento', 'Resolução', 'Follow-up']
      }
    ];

    const createdProjects = [];
    for (const projectData of upsProjects) {
      const project = await prisma.project.upsert({
        where: {
          name_workspaceId: {
            name: projectData.name,
            workspaceId: workspaceId,
          },
        },
        update: {},
        create: {
          name: projectData.name,
          description: projectData.description,
          workspaceId: workspaceId,
          createdById: marco.id,
          stages: projectData.stages,
        },
      });
      createdProjects.push(project);
    }
    console.log('✅ [UPS] Projects criados!');

    // 3. Seed Tasks específicas do UPS
    console.log('📋 [UPS] Criando tasks...');
    
    const upsTasks = [
      // Tasks de Otimização de Rotas
      {
        title: 'Implementar algoritmo de otimização de rotas',
        description: 'Desenvolver e implementar algoritmo para otimizar rotas de entrega',
        status: 'IN_PROGRESS' as TaskStatus,
        priority: 'HIGH' as const,
        projectId: createdProjects.find(p => p.name === 'Otimização de Rotas')?.id,
        assignedToId: profiles[0]?.id,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 dias
        tags: ['algoritmo', 'otimização', 'rotas']
      },
      {
        title: 'Análise de dados históricos de entregas',
        description: 'Analisar padrões de entrega para melhorar planejamento de rotas',
        status: 'TODO' as TaskStatus,
        priority: 'MEDIUM' as const,
        projectId: createdProjects.find(p => p.name === 'Otimização de Rotas')?.id,
        assignedToId: profiles[1]?.id,
        dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 dias
        tags: ['análise', 'dados', 'histórico']
      },
      
      // Tasks de Expansão de Frotas
      {
        title: 'Pesquisa de veículos elétricos',
        description: 'Avaliar opções de veículos elétricos para a frota',
        status: 'IN_PROGRESS' as TaskStatus,
        priority: 'HIGH' as const,
        projectId: createdProjects.find(p => p.name === 'Expansão de Frotas')?.id,
        assignedToId: profiles[2]?.id,
        dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 dias
        tags: ['veículos', 'elétricos', 'sustentabilidade']
      },
      {
        title: 'Treinamento de motoristas',
        description: 'Capacitar motoristas para novos veículos e tecnologias',
        status: 'TODO' as TaskStatus,
        priority: 'MEDIUM' as const,
        projectId: createdProjects.find(p => p.name === 'Expansão de Frotas')?.id,
        assignedToId: profiles[0]?.id,
        dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 dias
        tags: ['treinamento', 'motoristas', 'capacitação']
      },
      
      // Tasks de Digitalização
      {
        title: 'Implementar sistema de rastreamento em tempo real',
        description: 'Desenvolver sistema para rastreamento de pacotes em tempo real',
        status: 'IN_PROGRESS' as TaskStatus,
        priority: 'HIGH' as const,
        projectId: createdProjects.find(p => p.name === 'Digitalização de Processos')?.id,
        assignedToId: profiles[1]?.id,
        dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 dias
        tags: ['rastreamento', 'tempo-real', 'sistema']
      },
      {
        title: 'Automatizar processo de agendamento',
        description: 'Criar sistema automatizado para agendamento de entregas',
        status: 'TODO' as TaskStatus,
        priority: 'MEDIUM' as const,
        projectId: createdProjects.find(p => p.name === 'Digitalização de Processos')?.id,
        assignedToId: profiles[2]?.id,
        dueDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), // 28 dias
        tags: ['automação', 'agendamento', 'processo']
      },
      
      // Tasks de Sustentabilidade
      {
        title: 'Implementar programa de reciclagem',
        description: 'Criar programa de reciclagem de embalagens e materiais',
        status: 'TODO' as TaskStatus,
        priority: 'MEDIUM' as const,
        projectId: createdProjects.find(p => p.name === 'Sustentabilidade')?.id,
        assignedToId: profiles[0]?.id,
        dueDate: new Date(Date.now() + 42 * 24 * 60 * 60 * 1000), // 42 dias
        tags: ['reciclagem', 'sustentabilidade', 'embalagens']
      },
      {
        title: 'Reduzir pegada de carbono',
        description: 'Implementar medidas para reduzir emissões de CO2',
        status: 'TODO' as TaskStatus,
        priority: 'HIGH' as const,
        projectId: createdProjects.find(p => p.name === 'Sustentabilidade')?.id,
        assignedToId: profiles[1]?.id,
        dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 dias
        tags: ['carbono', 'emissões', 'sustentabilidade']
      },
      
      // Tasks de Atendimento
      {
        title: 'Melhorar tempo de resposta ao cliente',
        description: 'Otimizar processos para reduzir tempo de resposta',
        status: 'IN_PROGRESS' as TaskStatus,
        priority: 'HIGH' as const,
        projectId: createdProjects.find(p => p.name === 'Atendimento ao Cliente')?.id,
        assignedToId: profiles[2]?.id,
        dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 dias
        tags: ['atendimento', 'tempo', 'resposta']
      }
    ];

    for (const taskData of upsTasks) {
      if (taskData.projectId) {
        await prisma.task.create({
          data: {
            title: taskData.title,
            description: taskData.description,
            status: taskData.status,
            priority: taskData.priority,
            projectId: taskData.projectId,
            assignedToId: taskData.assignedToId,
            dueDate: taskData.dueDate,
            workspaceId: workspaceId,
            createdById: marco.id,
            tags: taskData.tags,
          },
        });
      }
    }
    console.log('✅ [UPS] Tasks criadas!');

    // 4. Seed Tags específicas do UPS
    console.log('🏷️ [UPS] Criando tags...');
    
    const upsTags = [
      { name: 'leads', color: '#3B82F6', description: 'Tarefas relacionadas a geração e qualificação de leads' },
      { name: 'prospecção', color: '#10B981', description: 'Tarefas de prospecção de clientes' },
      { name: 'qualificação', color: '#F59E0B', description: 'Tarefas de qualificação de prospects' },
      { name: 'vendas', color: '#EF4444', description: 'Tarefas de vendas e fechamento' },
      { name: 'negociação', color: '#8B5CF6', description: 'Tarefas de negociação e contratos' },
      { name: 'atendimento', color: '#06B6D4', description: 'Tarefas de atendimento ao cliente' },
      { name: 'suporte', color: '#84CC16', description: 'Tarefas de suporte técnico' },
      { name: 'follow-up', color: '#F97316', description: 'Tarefas de acompanhamento pós-venda' },
      { name: 'relacionamento', color: '#EC4899', description: 'Tarefas de relacionamento com clientes' },
      { name: 'conversão', color: '#6366F1', description: 'Tarefas de conversão de leads' }
    ];

    for (const tagData of upsTags) {
      await prisma.tag.upsert({
        where: {
          name_workspaceId: {
            name: tagData.name,
            workspaceId: workspaceId,
          },
        },
        update: {},
        create: {
          name: tagData.name,
          color: tagData.color,
          description: tagData.description,
          workspaceId: workspaceId,
          createdById: marco.id,
        },
      });
    }
    console.log('✅ [UPS] Tags criadas!');

    // 5. Seed MCP Servers específicos do UPS
    console.log('🚀 [UPS] Criando MCP Servers...');
    
    const upsMcpServers = [
      {
        name: 'UPS Logistics MCP',
        slug: 'ups-logistics-mcp',
        description: 'MCP Server para gestão logística e operações da UPS',
        url: 'https://mcp.ups.com/logistics',
        status: 'ACTIVE' as const,
        settings: {
          transport: 'http',
          host: 'localhost',
          port: 3001,
          capabilities: {
            tools: true,
            resources: true,
            prompts: true
          },
          authentication: {
            type: 'bearer',
            token: 'ups_mcp_token_123'
          }
        },
        tools: {
          track_package: {
            description: 'Rastrear status de entrega de pacotes',
            parameters: {
              trackingNumber: { type: 'string', required: true }
            }
          },
          optimize_route: {
            description: 'Otimizar rotas de entrega para reduzir tempo e custos',
            parameters: {
              deliveries: { type: 'array', required: true }
            }
          },
          schedule_delivery: {
            description: 'Agendar entrega de pacotes',
            parameters: {
              packageId: { type: 'string', required: true },
              deliveryDate: { type: 'string', required: true },
              address: { type: 'string', required: true }
            }
          },
          fleet_management: {
            description: 'Gerenciar frota de veículos e motoristas',
            parameters: {
              action: { type: 'string', required: true },
              vehicleId: { type: 'string', required: false },
              driverId: { type: 'string', required: false }
            }
          },
          customer_service: {
            description: 'Atender solicitações e reclamações de clientes',
            parameters: {
              customerId: { type: 'string', required: true },
              issue: { type: 'string', required: true },
              category: { type: 'string', required: true }
            }
          }
        },
        resources: {
          delivery_routes: {
            description: 'Recursos de rotas de entrega e otimização',
            mimeType: 'application/json'
          },
          fleet_status: {
            description: 'Status da frota de veículos em tempo real',
            mimeType: 'application/json'
          },
          customer_data: {
            description: 'Dados de clientes e histórico de entregas',
            mimeType: 'application/json'
          }
        },
        prompts: {
          delivery_status_update: {
            description: 'Template para atualização de status de entrega',
            template: 'Pacote {{trackingNumber}} está {{status}} e será entregue em {{estimatedDelivery}} no endereço {{address}}.',
            category: 'customer_communication'
          },
          route_optimization_report: {
            description: 'Relatório de otimização de rotas',
            template: 'Rota otimizada para {{routeId}}: {{totalDistance}}km, {{estimatedTime}}min, {{fuelCost}}R$. Economia de {{savings}}%.',
            category: 'operations'
          }
        }
      }
    ];

    for (const serverData of upsMcpServers) {
      await prisma.mcpServer.upsert({
        where: {
          slug_workspaceId: {
            slug: serverData.slug,
            workspaceId: workspaceId,
          },
        },
        update: {},
        create: {
          ...serverData,
          workspaceId: workspaceId,
          createdById: marco.id,
        },
      });
    }
    console.log('✅ [UPS] MCP Servers criados!');

    // 6. Seed Billing para o Marco (Plano Enterprise - R$ 199,00)
    console.log('💳 [UPS] Criando assinatura Enterprise...');
    
    await prisma.billing.upsert({
      where: {
        workspaceId: workspaceId,
      },
      update: {},
      create: {
        workspaceId: workspaceId,
        plan: 'ENTERPRISE',
        status: 'ACTIVE',
        price: 199.00,
        currency: 'BRL',
        billingData: {
          features: ['unlimited_agents', 'advanced_analytics', 'priority_support', 'custom_integrations'],
          limits: {
            agents: -1, // ilimitado
            projects: -1,
            tasks: -1,
            contacts: -1
          }
        }
      },
    });
    console.log('✅ [UPS] Assinatura Enterprise criada!');

    console.log('🎉 [UPS] Seed do workspace UPS concluído com sucesso!');
    
    return {
      workspaceId,
      contacts: 3,
      flows: 1,
      agents: 5,
      projects: 5,
      tasks: 10,
      tags: 10,
      mcpServers: 5,
      billing: 'Enterprise (R$ 199,00)',
      members: profiles.length,
      createdBy: marco.name
    };
  } catch (error) {
    console.error('❌ [UPS] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
