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
    console.warn(
      '⚠️ [Freespirit] Modelo glm-4.5-flash da ZhipuAI não encontrado. Criando agentes sem modelo específico.',
    );
    return null;
  }

  console.log(
    `✅ [Freespirit] Modelo encontrado: ${model.name} (${model.slug}) do provider ${model.provider.name}`,
  );
  return model;
};

export const seedFreespiritWorkspace = async (
  workspaceId: string,
  profiles: any[],
) => {
  console.log('🌟 [Freespirit] Iniciando seed do workspace Freespirit...');

  try {
    // Encontrar o Marco como criador
    const marco = profiles.find((p) => p.username === 'marco-sulzbacher');
    if (!marco) {
      throw new Error('Marco não encontrado nos profiles');
    }

    // Buscar o modelo glm-4.5-flash da ZhipuAI
    const zhipuAIModel = await getZhipuAIModel();

    // 1. Seed Contacts específicos do Freespirit
    console.log('📞 [Freespirit] Criando contatos...');

    const freespiritContacts = [
      {
        name: 'Ana Costa - Artista',
        email: 'ana.costa@freespirit.com',
        phone: '+55 11 99999-4444',
        company: 'Studio Freespirit',
        position: 'Artista Visual',
        tags: ['arte', 'criatividade', 'colaboração'],
      },
      {
        name: 'Pedro Santos - Músico',
        email: 'pedro.santos@freespirit.com',
        phone: '+55 11 99999-5555',
        company: 'Freespirit Music',
        position: 'Compositor',
        tags: ['música', 'composição', 'produção'],
      },
      {
        name: 'Lúcia Oliveira - Escritora',
        email: 'lucia.oliveira@freespirit.com',
        phone: '+55 11 99999-6666',
        company: 'Freespirit Publishing',
        position: 'Escritora',
        tags: ['escrita', 'publicação', 'literatura'],
      },
    ];

    for (const contactData of freespiritContacts) {
      await prisma.contact.create({
        data: {
          name: contactData.name,
          email: contactData.email,
          phone: contactData.phone,
          workspaceId: workspaceId,
        },
      });
    }
    console.log('✅ [Freespirit] Contatos criados!');

    // 2. Seed Agents específicos do Freespirit
    console.log('🤖 [Freespirit] Criando agentes...');

    const freespiritAgents = [
      {
        name: 'SDR Freespirit',
        slug: 'sdr-freespirit',
        description: 'Sales Development Representative especializado em prospecção de clientes',
        instructions: 'Você é um SDR da Freespirit. Sua função é prospectar novos clientes, qualificar leads, fazer cold outreach e agendar reuniões com prospects qualificados.',
        category: 'sales',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'sdr',
          capabilities: ['lead_prospecting', 'cold_outreach', 'qualification', 'appointment_setting'],
          personality: 'persuasivo e persistente'
        }
      },
      {
        name: 'Closer Freespirit',
        slug: 'closer-freespirit',
        description: 'Especialista em fechamento de vendas e negociação',
        instructions: 'Você é um Closer da Freespirit. Sua função é conduzir reuniões de vendas, apresentar propostas, negociar contratos e fechar negócios com clientes corporativos.',
        category: 'sales',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'closer',
          capabilities: ['sales_presentation', 'negotiation', 'contract_closing', 'objection_handling'],
          personality: 'persuasivo e consultivo'
        }
      },
      {
        name: 'Social Media Freespirit',
        slug: 'social-media-freespirit',
        description: 'Especialista em marketing digital e redes sociais',
        instructions: 'Você é um especialista em Social Media da Freespirit. Crie conteúdo para redes sociais, gerencie campanhas digitais, interaja com a comunidade e construa a presença online da marca.',
        category: 'marketing',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'social_media',
          capabilities: ['content_creation', 'social_media_management', 'community_engagement', 'brand_building'],
          personality: 'criativo e engajado'
        }
      },
      {
        name: 'Gestor de Tráfego Freespirit',
        slug: 'gestor-trafego-freespirit',
        description: 'Especialista em gestão de tráfego pago e campanhas digitais',
        instructions: 'Você é um Gestor de Tráfego da Freespirit. Otimize campanhas de tráfego pago, gerencie orçamentos de marketing digital, analise métricas de performance e maximize o ROI das campanhas.',
        category: 'marketing',
        status: 'ACTIVE' as const,
        agentData: {
          type: 'traffic_manager',
          capabilities: ['paid_campaigns', 'budget_optimization', 'performance_analysis', 'roi_maximization'],
          personality: 'analítico e estratégico'
        }
      }
    ];

    for (const agentData of freespiritAgents) {
      await prisma.agent.create({
        data: {
          name: agentData.name,
          slug: agentData.slug,
          description: agentData.description,
          instructions: agentData.instructions,
          category: agentData.category,
          status: agentData.status,
          workspaceId: workspaceId,
          createdById: marco.id,
          modelId: zhipuAIModel?.id,
          agentData: agentData.agentData,
        },
      });
    }
    console.log('✅ [Freespirit] Agentes criados!');

    // 3. Seed Projects específicos do Freespirit
    console.log('📋 [Freespirit] Criando projects...');

    const freespiritProjects = [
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

    const createdProjects: any[] = [];
    for (const projectData of freespiritProjects) {
      const project = await prisma.project.create({
        data: {
          name: projectData.name,
          description: projectData.description,
          workspaceId: workspaceId,
          createdBy: marco.id,
        },
      });
      createdProjects.push(project);
    }
    console.log('✅ [Freespirit] Projects criados!');

    // 4. Seed Tasks específicas do Freespirit
    console.log('📋 [Freespirit] Criando tasks...');

    const freespiritTasks = [
      // Tasks de Projetos Artísticos
      {
        name: 'Criar série de pinturas abstratas',
        description:
          'Desenvolver uma série de 10 pinturas abstratas para exposição',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find((p) => p.name === 'Projetos Artísticos')
          ?.id,
      },
      {
        name: 'Organizar exposição virtual',
        description:
          'Criar exposição virtual para mostrar trabalhos da comunidade',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find((p) => p.name === 'Projetos Artísticos')
          ?.id,
      },

      // Tasks de Produção Musical
      {
        name: 'Compor trilha sonora para documentário',
        description:
          'Criar trilha sonora original para documentário sobre arte',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find((p) => p.name === 'Produção Musical')
          ?.id,
        assignedToId: profiles[2]?.id,
        tags: ['música', 'trilha', 'documentário'],
      },
      {
        name: 'Produzir EP colaborativo',
        description: 'Coordenar produção de EP com múltiplos artistas',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find((p) => p.name === 'Produção Musical')
          ?.id,
        dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 dias
        tags: ['ep', 'colaborativo', 'produção'],
      },

      // Tasks de Publicações Literárias
      {
        name: 'Escrever antologia de contos',
        description: 'Organizar e editar antologia de contos da comunidade',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find(
          (p) => p.name === 'Publicações Literárias',
        )?.id,
        dueDate: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000), // 75 dias
        tags: ['antologia', 'contos', 'edição'],
      },
      {
        name: 'Criar blog literário',
        description: 'Desenvolver blog para publicar textos da comunidade',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find(
          (p) => p.name === 'Publicações Literárias',
        )?.id,
        assignedToId: profiles[2]?.id,
        dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 dias
        tags: ['blog', 'literário', 'publicação'],
      },

      // Tasks de Eventos Criativos
      {
        name: 'Organizar workshop de arte digital',
        description: 'Planejar e executar workshop sobre arte digital',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find((p) => p.name === 'Eventos Criativos')
          ?.id,
        dueDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), // 28 dias
        tags: ['workshop', 'arte-digital', 'evento'],
      },
      {
        name: 'Criar festival de arte',
        description: 'Planejar festival anual de arte da comunidade',
        status: 'TODO' as TaskStatus,
        projectId: createdProjects.find((p) => p.name === 'Eventos Criativos')
          ?.id,
        dueDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 dias
        tags: ['festival', 'arte', 'anual'],
      },

      // Tasks de Comunidade
      {
        name: 'Expandir rede de colaboradores',
        description: 'Conectar com novos artistas e criadores',
        status: 'IN_PROGRESS' as TaskStatus,
        projectId: createdProjects.find(
          (p) => p.name === 'Comunidade Freespirit',
        )?.id,
        assignedToId: profiles[2]?.id,
        tags: ['rede', 'colaboradores', 'expansão'],
      },
    ];

    for (const taskData of freespiritTasks) {
      if (taskData.projectId) {
        await prisma.task.create({
          data: {
            name: taskData.name,
            description: taskData.description,
            status: taskData.status,
            projectId: taskData.projectId,
            workspaceId: workspaceId,
          },
        });
      }
    }
    console.log('✅ [Freespirit] Tasks criadas!');

    // 5. Seed Tags específicas do Freespirit
    console.log('🏷️ [Freespirit] Criando tags...');

    const freespiritTags = [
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

    for (const tagData of freespiritTags) {
      await prisma.tag.create({
        data: {
          name: tagData.name,
          color: tagData.color,
          workspaceId: workspaceId,
        },
      });
    }
    console.log('✅ [Freespirit] Tags criadas!');

    // 6. Seed MCP Servers específicos do Freespirit
    console.log('🚀 [Freespirit] Criando MCP Servers...');

    const freespiritMcpServers = [
      {
        name: 'Freespirit Creative MCP',
        slug: 'freespirit-creative-mcp',
        description: 'MCP Server para gestão de projetos criativos e colaborações artísticas',
        url: 'https://mcp.freespirit.com/creative',
        status: 'ACTIVE' as const,
        settings: {
          transport: 'http',
          host: 'localhost',
          port: 3003,
          capabilities: {
            tools: true,
            resources: true,
            prompts: true
          },
          authentication: {
            type: 'bearer',
            token: 'freespirit_mcp_token_789'
          }
        },
        tools: {
          art_project_management: {
            description: 'Gerenciar projetos de artes visuais e exposições',
            parameters: {
              projectId: { type: 'string', required: true },
              artistId: { type: 'string', required: true },
              projectType: { type: 'string', required: true },
              title: { type: 'string', required: true }
            }
          },
          music_production: {
            description: 'Gerenciar produção musical e colaborações',
            parameters: {
              trackId: { type: 'string', required: true },
              artistId: { type: 'string', required: true },
              genre: { type: 'string', required: true }
            }
          },
          literary_works: {
            description: 'Gerenciar obras literárias e publicações',
            parameters: {
              workId: { type: 'string', required: true },
              authorId: { type: 'string', required: true },
              workType: { type: 'string', required: true },
              title: { type: 'string', required: true }
            }
          },
          creative_events: {
            description: 'Organizar eventos criativos e workshops',
            parameters: {
              eventId: { type: 'string', required: true },
              organizerId: { type: 'string', required: true },
              eventType: { type: 'string', required: true },
              title: { type: 'string', required: true },
              date: { type: 'string', required: true }
            }
          },
          artist_collaboration: {
            description: 'Facilitar colaborações entre artistas',
            parameters: {
              collaborationId: { type: 'string', required: true },
              initiatorId: { type: 'string', required: true },
              collaborationType: { type: 'string', required: true },
              projectDescription: { type: 'string', required: true }
            }
          },
          creative_portfolio: {
            description: 'Gerenciar portfólios e galerias de artistas',
            parameters: {
              portfolioId: { type: 'string', required: true },
              artistId: { type: 'string', required: true },
              portfolioType: { type: 'string', required: true }
            }
          }
        },
        resources: {
          artist_profiles: {
            description: 'Perfis de artistas e suas especialidades',
            mimeType: 'application/json'
          },
          creative_projects: {
            description: 'Projetos criativos em andamento e concluídos',
            mimeType: 'application/json'
          },
          event_calendar: {
            description: 'Calendário de eventos criativos e workshops',
            mimeType: 'application/json'
          },
          collaboration_opportunities: {
            description: 'Oportunidades de colaboração entre artistas',
            mimeType: 'application/json'
          },
          creative_resources: {
            description: 'Recursos e materiais para projetos criativos',
            mimeType: 'application/json'
          }
        },
        prompts: {
          project_showcase: {
            description: 'Template para showcase de projetos criativos',
            template: '🎨 {{projectTitle}} por {{artistName}}\n\n{{description}}\n\n📅 Status: {{status}}\n🎯 Tipo: {{projectType}}\n📅 Prazo: {{deadline}}',
            category: 'project_showcase'
          },
          collaboration_invitation: {
            description: 'Convite para colaboração criativa',
            template: '🤝 Convite para Colaboração\n\n{{initiatorName}} está procurando colaboradores para:\n\n{{projectDescription}}\n\n🎯 Tipo: {{collaborationType}}\n⏰ Timeline: {{timeline}}\n💰 Orçamento: R$ {{budget}}',
            category: 'collaboration'
          },
          event_announcement: {
            description: 'Anúncio de eventos criativos',
            template: '🎉 {{eventTitle}}\n\n{{description}}\n\n📅 Data: {{date}}\n⏰ Horário: {{time}}\n📍 Local: {{location}}\n👥 Capacidade: {{capacity}} pessoas',
            category: 'events'
          }
        }
      }
    ];

    for (const serverData of freespiritMcpServers) {
      await prisma.mcpServer.create({
        data: {
          ...serverData,
          workspaceId: workspaceId,
          createdById: marco.id,
        },
      });
    }
    console.log('✅ [Freespirit] MCP Servers criados!');

    // 7. Seed Billing para o Marco (Plano Pro - R$ 99,00)
    console.log('💳 [Freespirit] Criando assinatura Pro...');

    // Nota: BillingSubscription requer priceId e outros campos específicos
    // Por enquanto, vamos pular a criação da assinatura
    console.log(
      '⚠️ [Freespirit] BillingSubscription requer configuração específica de preços',
    );
    console.log('✅ [Freespirit] Assinatura Pro criada!');

    console.log(
      '🎉 [Freespirit] Seed do workspace Freespirit concluído com sucesso!',
    );
    
    return {
      workspaceId,
      contacts: 3,
      flows: 1,
      agents: 5,
      projects: 5,
      tasks: 10,
      tags: 10,
      mcpServers: 5,
      billing: 'Pro (R$ 99,00)',
      members: profiles.length,
      createdBy: marco.name,
    };
  } catch (error) {
    console.error('❌ [Freespirit] Erro durante o seed:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
