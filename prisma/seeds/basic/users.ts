#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();

// Função para criar cliente Supabase
const createSupabaseClient = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.warn(
      '⚠️ Variáveis do Supabase não configuradas. Usuários serão criados apenas no banco local.',
    );
    return null;
  }

  return createClient(supabaseUrl, supabaseServiceRoleKey);
};

// Função para criar usuários no Supabase Auth
const createSupabaseUser = async (
  supabase: any,
  userData: any,
): Promise<any> => {
  try {
    console.log(`🔐 Criando usuário no Supabase: ${userData.email}`);

    const { data, error } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true, // Confirmar email automaticamente
      user_metadata: {
        name: userData.name,
        username: userData.username,
        role: userData.role,
      },
    });

    if (error) {
      console.error(`❌ Erro ao criar usuário no Supabase: ${error.message}`);
      return null;
    }

    console.log(`✅ Usuário criado no Supabase: ${data.user.id}`);
    return data.user;
  } catch (error: any) {
    console.error(
      `❌ Erro inesperado ao criar usuário no Supabase: ${error.message}`,
    );
    return null;
  }
};

// Função para criar workspaces
const createWorkspaces = async (profiles: any[]) => {
  console.log('🏢 Criando workspaces...');
  const workspaces: any[] = [];

  const workspaceData = [
    {
      name: 'MenteSegura',
      description: 'Plataforma de saúde mental e bem-estar',
      slug: 'mentesegura',
      settings: {
        theme: 'calm',
        notifications: true,
        language: 'pt-BR',
        features: ['therapy', 'meditation', 'wellness'],
      },
    },
    {
      name: 'FreeSpirit',
      description: 'Plataforma de desenvolvimento pessoal e espiritual',
      slug: 'freespirit',
      settings: {
        theme: 'spiritual',
        notifications: true,
        language: 'pt-BR',
        features: ['meditation', 'coaching', 'community'],
      },
    },
    {
      name: 'LearnAI',
      description: 'Plataforma de educação em inteligência artificial',
      slug: 'learnai',
      settings: {
        theme: 'tech',
        notifications: true,
        language: 'pt-BR',
        features: ['courses', 'ai-tools', 'certification'],
      },
    },
    {
      name: 'Cotize',
      description: 'Plataforma de cotação e comparação de preços',
      slug: 'cotize',
      settings: {
        theme: 'business',
        notifications: true,
        language: 'pt-BR',
        features: ['quotes', 'comparison', 'analytics'],
      },
    },
    {
      name: 'UPS',
      description: 'Sistema de gestão logística e rastreamento de entregas',
      slug: 'ups',
      settings: {
        theme: 'logistics',
        notifications: true,
        language: 'pt-BR',
        features: ['tracking', 'delivery', 'logistics', 'shipping'],
      },
    },
    {
      name: 'Aguashow',
      description: 'Plataforma de entretenimento aquático e eventos',
      slug: 'aguashow',
      settings: {
        theme: 'aquatic',
        notifications: true,
        language: 'pt-BR',
        features: ['events', 'entertainment', 'aquatic', 'shows'],
      },
    },
  ];

  for (const workspaceInfo of workspaceData) {
    try {
      // Verificar se o workspace já existe
      const existingWorkspace = await prisma.workspace.findFirst({
        where: { slug: workspaceInfo.slug },
      });

      let workspace;
      if (existingWorkspace) {
        console.log(`⚠️ Workspace já existe: ${workspaceInfo.name}`);
        workspace = existingWorkspace;
      } else {
        // Criar workspace
        workspace = await prisma.workspace.create({
          data: {
            name: workspaceInfo.name,
            description: workspaceInfo.description,
            slug: workspaceInfo.slug,
            settings: workspaceInfo.settings,
            createdById: profiles[0].id, // Marco como criador
          },
        });
        console.log(`✅ Workspace criado: ${workspace.name}`);
      }

      workspaces.push(workspace);
    } catch (error) {
      console.error(`❌ Erro ao criar workspace ${workspaceInfo.name}:`, error);
    }
  }

  return workspaces;
};

// Função para criar agentes
const createAgents = async (workspaces: any[], profiles: any[]) => {
  console.log('🤖 Criando agentes...');
  const agents: any[] = [];

  for (const workspace of workspaces) {
    console.log(`🔄 Criando agentes para workspace: ${workspace.name}`);

    // Verificar se o supervisor já existe
    let supervisorAgent = await prisma.agent.findFirst({
      where: { slug: `supervisor-${workspace.slug}` },
    });

    if (!supervisorAgent) {
      // Agente Supervisor Principal
      supervisorAgent = await prisma.agent.create({
        data: {
          name: `Supervisor ${workspace.name}`,
          slug: `supervisor-${workspace.slug}`,
          instructions: `Você é o supervisor principal do workspace ${workspace.name}. Coordene as atividades dos subagentes de Marketing, Vendas e Atendimento, garantindo que todos trabalhem em harmonia para alcançar os objetivos do negócio.`,
          description: `Supervisor principal responsável pela coordenação geral do workspace ${workspace.name}`,
          workspaceId: workspace.id,
          createdById: profiles[0].id,
          status: 'ACTIVE',
          category: 'supervisor',
          role: 'supervisor',
          framework: 'VOLTAGENT',
        },
      });
      console.log(`✅ Supervisor criado: ${supervisorAgent.name}`);
    } else {
      console.log(`⚠️ Supervisor já existe: ${supervisorAgent.name}`);
    }

    // Subagentes com instruções específicas por workspace
    const getWorkspaceSpecificInstructions = (
      workspaceName: string,
      category: string,
    ) => {
      const baseInstructions = {
        marketing: {
          MenteSegura: `Você é o agente de Marketing da MenteSegura, plataforma de saúde mental. Foque em conteúdo sobre bem-estar, terapias, meditação e saúde mental. Crie campanhas que promovam autocuidado e quebra de tabus sobre saúde mental.`,
          FreeSpirit: `Você é o agente de Marketing da FreeSpirit, plataforma de desenvolvimento pessoal. Desenvolva conteúdo sobre crescimento pessoal, espiritualidade, coaching e transformação de vida.`,
          LearnAI: `Você é o agente de Marketing da LearnAI, plataforma de educação em IA. Crie conteúdo técnico sobre inteligência artificial, machine learning, automação e futuro da tecnologia.`,
          Cotize: `Você é o agente de Marketing da Cotize, plataforma de cotação. Foque em conteúdo sobre economia, comparação de preços, economia doméstica e decisões de compra inteligentes.`,
          UPS: `Você é o agente de Marketing da UPS, sistema logístico. Desenvolva conteúdo sobre logística, supply chain, eficiência operacional e inovação em entregas.`,
          Aguashow: `Você é o agente de Marketing da Aguashow, plataforma de entretenimento aquático. Crie conteúdo sobre eventos aquáticos, entretenimento, shows e experiências únicas.`,
        },
        sales: {
          MenteSegura: `Você é o agente de Vendas da MenteSegura. Foque em vender serviços de terapia, consultas psicológicas e programas de bem-estar. Seja empático e compreensivo.`,
          FreeSpirit: `Você é o agente de Vendas da FreeSpirit. Venda cursos de desenvolvimento pessoal, coaching e programas de transformação de vida.`,
          LearnAI: `Você é o agente de Vendas da LearnAI. Venda cursos de IA, certificações técnicas e ferramentas de automação para empresas.`,
          Cotize: `Você é o agente de Vendas da Cotize. Venda serviços de cotação, comparação de preços e soluções de economia para consumidores e empresas.`,
          UPS: `Você é o agente de Vendas da UPS. Venda soluções logísticas, serviços de entrega, rastreamento e otimização de supply chain.`,
          Aguashow: `Você é o agente de Vendas da Aguashow. Venda ingressos para shows aquáticos, pacotes de entretenimento e experiências únicas.`,
        },
        support: {
          MenteSegura: `Você é o agente de Atendimento da MenteSegura. Forneça suporte emocional, orientação sobre uso da plataforma e conecte usuários com profissionais de saúde mental.`,
          FreeSpirit: `Você é o agente de Atendimento da FreeSpirit. Ajude usuários com questões sobre desenvolvimento pessoal, uso da plataforma e motivação.`,
          LearnAI: `Você é o agente de Atendimento da LearnAI. Forneça suporte técnico sobre cursos de IA, resolução de problemas e orientação educacional.`,
          Cotize: `Você é o agente de Atendimento da Cotize. Ajude usuários com comparações de preços, uso da plataforma e orientações sobre economia.`,
          UPS: `Você é o agente de Atendimento da UPS. Forneça suporte sobre rastreamento de entregas, problemas logísticos e otimização de processos.`,
          Aguashow: `Você é o agente de Atendimento da Aguashow. Ajude clientes com informações sobre shows, eventos, ingressos e experiências aquáticas.`,
        },
      };

      return (
        baseInstructions[category][workspaceName] ||
        `Você é o agente de ${category} do workspace ${workspaceName}.`
      );
    };

    const subAgents = [
      {
        name: `Marketing ${workspace.name}`,
        slug: `marketing-${workspace.slug}`,
        instructions: getWorkspaceSpecificInstructions(
          workspace.name,
          'marketing',
        ),
        description: `Agente especializado em marketing digital e criação de conteúdo para ${workspace.name}`,
        category: 'marketing',
        role: 'marketing',
      },
      {
        name: `Vendas ${workspace.name}`,
        slug: `vendas-${workspace.slug}`,
        instructions: getWorkspaceSpecificInstructions(workspace.name, 'sales'),
        description: `Agente especializado em vendas e prospecção para ${workspace.name}`,
        category: 'sales',
        role: 'sales',
      },
      {
        name: `Atendimento ${workspace.name}`,
        slug: `atendimento-${workspace.slug}`,
        instructions: getWorkspaceSpecificInstructions(
          workspace.name,
          'support',
        ),
        description: `Agente especializado em atendimento ao cliente para ${workspace.name}`,
        category: 'support',
        role: 'support',
      },
    ];

    for (const agentInfo of subAgents) {
      // Verificar se o agente já existe
      let agent = await prisma.agent.findFirst({
        where: { slug: agentInfo.slug },
      });

      if (!agent) {
        agent = await prisma.agent.create({
          data: {
            name: agentInfo.name,
            slug: agentInfo.slug,
            instructions: agentInfo.instructions,
            description: agentInfo.description,
            workspaceId: workspace.id,
            createdById: profiles[0].id,
            status: 'ACTIVE',
            category: agentInfo.category,
            role: agentInfo.role,
            framework: 'VOLTAGENT',
            supervisorAgentId: supervisorAgent.id,
          },
        });
        console.log(`✅ Agente criado: ${agent.name}`);
      } else {
        console.log(`⚠️ Agente já existe: ${agent.name}`);
      }

      agents.push(agent);
    }

    agents.push(supervisorAgent);
  }

  return agents;
};

// Função para criar tasks
const createTasks = async (agents: any[], workspaces: any[]) => {
  console.log('📋 Criando tasks...');
  const tasks: any[] = [];

  for (const workspace of workspaces) {
    console.log(`🔄 Criando tasks para workspace: ${workspace.name}`);

    // Buscar agentes do workspace
    const workspaceAgents = agents.filter(
      (agent) => agent.workspaceId === workspace.id,
    );
    const marketingAgent = workspaceAgents.find(
      (agent) => agent.category === 'marketing',
    );
    const salesAgent = workspaceAgents.find(
      (agent) => agent.category === 'sales',
    );
    const supportAgent = workspaceAgents.find(
      (agent) => agent.category === 'support',
    );

    // Tasks para Marketing específicas por workspace
    if (marketingAgent) {
      const getMarketingTasks = (workspaceName: string) => {
        const tasksByWorkspace = {
          MenteSegura: [
            {
              name: 'Conteúdo de Bem-estar Mental',
              description: 'Criar conteúdo sobre saúde mental e bem-estar',
              instructions:
                'Produzir 5 posts sobre terapias, meditação e autocuidado, 2 artigos sobre saúde mental semanalmente.',
              frequency: { type: 'weekly', day: 1, time: '09:00' },
            },
            {
              name: 'Campanhas de Conscientização',
              description: 'Desenvolver campanhas sobre saúde mental',
              instructions:
                'Criar campanhas mensais sobre quebra de tabus, prevenção e promoção da saúde mental.',
              frequency: { type: 'monthly', day: 1, time: '10:00' },
            },
          ],
          FreeSpirit: [
            {
              name: 'Conteúdo de Desenvolvimento Pessoal',
              description: 'Criar conteúdo sobre crescimento pessoal',
              instructions:
                'Produzir 5 posts sobre coaching, espiritualidade e transformação, 2 artigos sobre desenvolvimento pessoal semanalmente.',
              frequency: { type: 'weekly', day: 1, time: '09:00' },
            },
            {
              name: 'Programas de Transformação',
              description: 'Desenvolver programas de mudança de vida',
              instructions:
                'Criar conteúdo para programas de 30, 60 e 90 dias de transformação pessoal.',
              frequency: { type: 'monthly', day: 1, time: '10:00' },
            },
          ],
          LearnAI: [
            {
              name: 'Conteúdo Técnico de IA',
              description: 'Criar conteúdo educacional sobre IA',
              instructions:
                'Produzir 5 posts técnicos sobre machine learning, 2 tutoriais de IA semanalmente.',
              frequency: { type: 'weekly', day: 1, time: '09:00' },
            },
            {
              name: 'Tendências Tecnológicas',
              description: 'Analisar tendências em IA e tecnologia',
              instructions:
                'Pesquisar e criar conteúdo sobre as últimas tendências em IA, automação e futuro da tecnologia.',
              frequency: { type: 'weekly', day: 3, time: '10:00' },
            },
          ],
          Cotize: [
            {
              name: 'Conteúdo de Economia',
              description: 'Criar conteúdo sobre economia e comparação',
              instructions:
                'Produzir 5 posts sobre economia doméstica, 2 artigos sobre comparação de preços semanalmente.',
              frequency: { type: 'weekly', day: 1, time: '09:00' },
            },
            {
              name: 'Análise de Mercado',
              description: 'Analisar tendências de preços e mercado',
              instructions:
                'Monitorar e analisar variações de preços, tendências de consumo e oportunidades de economia.',
              frequency: { type: 'weekly', day: 3, time: '10:00' },
            },
          ],
          UPS: [
            {
              name: 'Conteúdo Logístico',
              description: 'Criar conteúdo sobre logística e supply chain',
              instructions:
                'Produzir 5 posts sobre eficiência logística, 2 artigos sobre otimização de entregas semanalmente.',
              frequency: { type: 'weekly', day: 1, time: '09:00' },
            },
            {
              name: 'Inovação em Entregas',
              description: 'Desenvolver conteúdo sobre inovações logísticas',
              instructions:
                'Criar conteúdo sobre novas tecnologias em logística, automação e sustentabilidade.',
              frequency: { type: 'weekly', day: 3, time: '10:00' },
            },
          ],
          Aguashow: [
            {
              name: 'Conteúdo de Entretenimento',
              description: 'Criar conteúdo sobre shows e eventos aquáticos',
              instructions:
                'Produzir 5 posts sobre shows aquáticos, 2 artigos sobre entretenimento semanalmente.',
              frequency: { type: 'weekly', day: 1, time: '09:00' },
            },
            {
              name: 'Promoção de Eventos',
              description: 'Promover eventos e shows especiais',
              instructions:
                'Criar campanhas promocionais para eventos especiais, temporadas e shows exclusivos.',
              frequency: { type: 'weekly', day: 3, time: '10:00' },
            },
          ],
        };

        return (
          tasksByWorkspace[workspaceName] || [
            {
              name: 'Produção de Conteúdo Semanal',
              description:
                'Criar conteúdo relevante para as redes sociais e blog',
              instructions:
                'Produzir 5 posts para redes sociais e 2 artigos para blog semanalmente.',
              frequency: { type: 'weekly', day: 1, time: '09:00' },
            },
          ]
        );
      };

      const marketingTasks = getMarketingTasks(workspace.name);

      for (const taskInfo of marketingTasks) {
        // Verificar se a task já existe
        const existingTask = await prisma.task.findFirst({
          where: {
            name: taskInfo.name,
            workspaceId: workspace.id,
          },
        });

        if (!existingTask) {
          const task = await prisma.task.create({
            data: {
              name: taskInfo.name,
              description: taskInfo.description,
              instructions: taskInfo.instructions,
              agentId: taskInfo.agentId,
              workspaceId: workspace.id,
              status: 'ACTIVE',
              frequency: taskInfo.frequency,
              isActive: true,
            },
          });
          tasks.push(task);
          console.log(`✅ Task criada: ${task.name}`);
        } else {
          console.log(`⚠️ Task já existe: ${taskInfo.name}`);
          tasks.push(existingTask);
        }
      }
    }

    // Tasks para Vendas específicas por workspace
    if (salesAgent) {
      const getSalesTasks = (workspaceName: string) => {
        const tasksByWorkspace = {
          MenteSegura: [
            {
              name: 'Prospecção de Pacientes',
              description: 'Identificar pessoas interessadas em saúde mental',
              instructions:
                'Prospectar 15 pessoas diariamente interessadas em terapia, meditação e bem-estar mental.',
              frequency: { type: 'daily', time: '09:00' },
            },
            {
              name: 'Agendamento de Consultas',
              description: 'Agendar consultas e sessões de terapia',
              instructions:
                'Realizar follow-up com leads interessados em agendar consultas psicológicas e sessões de terapia.',
              frequency: { type: 'daily', time: '14:00' },
            },
          ],
          FreeSpirit: [
            {
              name: 'Prospecção de Coaching',
              description:
                'Identificar pessoas interessadas em desenvolvimento pessoal',
              instructions:
                'Prospectar 15 pessoas diariamente interessadas em coaching, desenvolvimento pessoal e transformação de vida.',
              frequency: { type: 'daily', time: '09:00' },
            },
            {
              name: 'Venda de Programas',
              description: 'Vender programas de transformação pessoal',
              instructions:
                'Apresentar e vender programas de 30, 60 e 90 dias de desenvolvimento pessoal.',
              frequency: { type: 'daily', time: '14:00' },
            },
          ],
          LearnAI: [
            {
              name: 'Prospecção B2B',
              description:
                'Identificar empresas interessadas em soluções de IA',
              instructions:
                'Prospectar 10 empresas diariamente interessadas em automação, IA e soluções tecnológicas.',
              frequency: { type: 'daily', time: '09:00' },
            },
            {
              name: 'Venda de Cursos Técnicos',
              description: 'Vender cursos e certificações de IA',
              instructions:
                'Apresentar e vender cursos de machine learning, certificações técnicas e ferramentas de IA.',
              frequency: { type: 'daily', time: '14:00' },
            },
          ],
          Cotize: [
            {
              name: 'Prospecção de Usuários',
              description: 'Identificar consumidores interessados em economia',
              instructions:
                'Prospectar 20 consumidores diariamente interessados em comparação de preços e economia doméstica.',
              frequency: { type: 'daily', time: '09:00' },
            },
            {
              name: 'Venda de Serviços Premium',
              description: 'Vender serviços premium de cotação',
              instructions:
                'Apresentar e vender serviços premium de comparação de preços e alertas de economia.',
              frequency: { type: 'daily', time: '14:00' },
            },
          ],
          UPS: [
            {
              name: 'Prospecção Logística',
              description: 'Identificar empresas com necessidades logísticas',
              instructions:
                'Prospectar 10 empresas diariamente com necessidades de otimização logística e supply chain.',
              frequency: { type: 'daily', time: '09:00' },
            },
            {
              name: 'Venda de Soluções',
              description: 'Vender soluções logísticas e de entrega',
              instructions:
                'Apresentar e vender soluções de rastreamento, otimização de rotas e gestão de entregas.',
              frequency: { type: 'daily', time: '14:00' },
            },
          ],
          Aguashow: [
            {
              name: 'Prospecção de Eventos',
              description: 'Identificar clientes para shows e eventos',
              instructions:
                'Prospectar 15 clientes diariamente interessados em shows aquáticos e entretenimento.',
              frequency: { type: 'daily', time: '09:00' },
            },
            {
              name: 'Venda de Ingressos',
              description: 'Vender ingressos e pacotes de entretenimento',
              instructions:
                'Apresentar e vender ingressos para shows, pacotes familiares e experiências exclusivas.',
              frequency: { type: 'daily', time: '14:00' },
            },
          ],
        };

        return (
          tasksByWorkspace[workspaceName] || [
            {
              name: 'Prospecção Ativa Diária',
              description: 'Identificar e qualificar novos leads potenciais',
              instructions:
                'Realizar prospecção ativa diária, identificando 20 novos leads potenciais.',
              frequency: { type: 'daily', time: '09:00' },
            },
          ]
        );
      };

      const salesTasks = getSalesTasks(workspace.name);

      for (const taskInfo of salesTasks) {
        // Verificar se a task já existe
        const existingTask = await prisma.task.findFirst({
          where: {
            name: taskInfo.name,
            workspaceId: workspace.id,
          },
        });

        if (!existingTask) {
          const task = await prisma.task.create({
            data: {
              name: taskInfo.name,
              description: taskInfo.description,
              instructions: taskInfo.instructions,
              agentId: taskInfo.agentId,
              workspaceId: workspace.id,
              status: 'ACTIVE',
              frequency: taskInfo.frequency,
              isActive: true,
            },
          });
          tasks.push(task);
          console.log(`✅ Task criada: ${task.name}`);
        } else {
          console.log(`⚠️ Task já existe: ${taskInfo.name}`);
          tasks.push(existingTask);
        }
      }
    }

    // Tasks para Atendimento específicas por workspace
    if (supportAgent) {
      const getSupportTasks = (workspaceName: string) => {
        const tasksByWorkspace = {
          MenteSegura: [
            {
              name: 'Suporte Emocional',
              description: 'Fornecer suporte emocional e orientação',
              instructions:
                'Fornecer suporte emocional, orientação sobre uso da plataforma e conectar usuários com profissionais de saúde mental.',
              frequency: { type: 'continuous' },
            },
            {
              name: 'Agendamento de Consultas',
              description: 'Ajudar com agendamento e remarcação',
              instructions:
                'Ajudar usuários com agendamento de consultas, remarcações e orientações sobre sessões de terapia.',
              frequency: { type: 'daily', time: '16:00' },
            },
          ],
          FreeSpirit: [
            {
              name: 'Suporte Motivacional',
              description: 'Fornecer suporte e motivação',
              instructions:
                'Fornecer suporte motivacional, orientação sobre programas de desenvolvimento pessoal e coaching.',
              frequency: { type: 'continuous' },
            },
            {
              name: 'Acompanhamento de Progresso',
              description: 'Acompanhar progresso dos usuários',
              instructions:
                'Acompanhar progresso dos usuários nos programas de transformação pessoal e fornecer feedback.',
              frequency: { type: 'daily', time: '16:00' },
            },
          ],
          LearnAI: [
            {
              name: 'Suporte Técnico Educacional',
              description: 'Fornecer suporte técnico sobre cursos',
              instructions:
                'Fornecer suporte técnico sobre cursos de IA, resolução de problemas e orientação educacional.',
              frequency: { type: 'continuous' },
            },
            {
              name: 'Orientação de Carreira',
              description: 'Orientar sobre carreira em IA',
              instructions:
                'Orientar estudantes sobre carreira em IA, certificações e oportunidades no mercado de trabalho.',
              frequency: { type: 'daily', time: '16:00' },
            },
          ],
          Cotize: [
            {
              name: 'Suporte de Comparação',
              description: 'Ajudar com comparações de preços',
              instructions:
                'Ajudar usuários com comparações de preços, uso da plataforma e orientações sobre economia.',
              frequency: { type: 'continuous' },
            },
            {
              name: 'Alertas de Economia',
              description: 'Configurar alertas de preços',
              instructions:
                'Ajudar usuários a configurar alertas de preços e notificações de oportunidades de economia.',
              frequency: { type: 'daily', time: '16:00' },
            },
          ],
          UPS: [
            {
              name: 'Suporte de Rastreamento',
              description: 'Ajudar com rastreamento de entregas',
              instructions:
                'Fornecer suporte sobre rastreamento de entregas, problemas logísticos e otimização de processos.',
              frequency: { type: 'continuous' },
            },
            {
              name: 'Otimização de Rotas',
              description: 'Ajudar com otimização logística',
              instructions:
                'Ajudar clientes com otimização de rotas, gestão de entregas e soluções logísticas.',
              frequency: { type: 'daily', time: '16:00' },
            },
          ],
          Aguashow: [
            {
              name: 'Suporte de Eventos',
              description: 'Ajudar com informações sobre shows',
              instructions:
                'Ajudar clientes com informações sobre shows, eventos, ingressos e experiências aquáticas.',
              frequency: { type: 'continuous' },
            },
            {
              name: 'Reservas e Ingressos',
              description: 'Ajudar com reservas e ingressos',
              instructions:
                'Ajudar clientes com reservas de ingressos, pacotes familiares e experiências exclusivas.',
              frequency: { type: 'daily', time: '16:00' },
            },
          ],
        };

        return (
          tasksByWorkspace[workspaceName] || [
            {
              name: 'Monitoramento de Tickets',
              description: 'Monitorar e responder tickets de suporte',
              instructions:
                'Monitorar tickets de suporte 24/7, respondendo em até 2 horas para tickets críticos.',
              frequency: { type: 'continuous' },
            },
          ]
        );
      };

      const supportTasks = getSupportTasks(workspace.name);

      for (const taskInfo of supportTasks) {
        // Verificar se a task já existe
        const existingTask = await prisma.task.findFirst({
          where: {
            name: taskInfo.name,
            workspaceId: workspace.id,
          },
        });

        if (!existingTask) {
          const task = await prisma.task.create({
            data: {
              name: taskInfo.name,
              description: taskInfo.description,
              instructions: taskInfo.instructions,
              agentId: taskInfo.agentId,
              workspaceId: workspace.id,
              status: 'ACTIVE',
              frequency: taskInfo.frequency,
              isActive: true,
            },
          });
          tasks.push(task);
          console.log(`✅ Task criada: ${task.name}`);
        } else {
          console.log(`⚠️ Task já existe: ${taskInfo.name}`);
          tasks.push(existingTask);
        }
      }
    }
  }

  return tasks;
};

// Função para associar workspaces aos usuários
const associateWorkspacesToUsers = async (
  workspaces: any[],
  profiles: any[],
) => {
  console.log('🔗 Associando workspaces aos usuários...');

  for (const workspace of workspaces) {
    for (const profile of profiles) {
      try {
        // Verificar se a associação já existe
        const existingMember = await prisma.workspaceMember.findFirst({
          where: {
            profileId: profile.id,
            workspaceId: workspace.id,
          },
        });

        if (!existingMember) {
          // Determinar role baseado no perfil do usuário
          let role = 'VIEWER';
          if (profile.role === 'ADMIN') {
            role = 'ADMIN';
          } else if (profile.role === 'EDITOR') {
            role = 'EDITOR';
          }

          await prisma.workspaceMember.create({
            data: {
              profileId: profile.id,
              workspaceId: workspace.id,
              role: role as any,
              status: 'ACTIVE',
            },
          });

          console.log(
            `✅ Usuário ${profile.name} associado ao workspace ${workspace.name} como ${role}`,
          );
        } else {
          console.log(
            `⚠️ Usuário ${profile.name} já está associado ao workspace ${workspace.name}`,
          );
        }
      } catch (error) {
        console.error(
          `❌ Erro ao associar usuário ${profile.name} ao workspace ${workspace.name}:`,
          error,
        );
      }
    }
  }
};

// Função para criar usuários
export const seedUsers = async () => {
  console.log('👥 Criando usuários...');
  const createdProfiles: any[] = [];

  // Criar cliente Supabase
  const supabase = createSupabaseClient();

  if (!supabase) {
    console.error(
      '❌ Cliente Supabase não configurado. Não é possível criar usuários autenticados.',
    );
    throw new Error('Supabase não configurado');
  }

  const usersData = [
    {
      name: 'Marco Sulzbacher',
      email: 'marco@supersquad.app',
      password: '123456',
      role: 'ADMIN' as const,
      username: 'marco-sulzbacher',
      bio: 'Desenvolvedor e administrador do sistema',
      whatsapp: '+5511777777777',
      gender: 'male',
      birthDate: new Date('1992-12-10'),
      completedOnboarding: true,
      settings: {
        theme: 'dark',
        notifications: false,
        language: 'pt-BR',
      },
    },
    {
      name: 'Thiago Gois',
      email: 'thiago@supersquad.app',
      password: '123456',
      role: 'EDITOR' as const,
      username: 'thiago-gois',
      bio: 'Product Manager especializado em produtos digitais e experiência do usuário',
      whatsapp: '+5511888888888',
      gender: 'male',
      birthDate: new Date('1985-08-20'),
      completedOnboarding: true,
      settings: {
        theme: 'light',
        notifications: true,
        language: 'pt-BR',
      },
    },
    {
      name: 'Danilo Gomes',
      email: 'danilo@supersquad.app',
      password: '123456',
      role: 'EDITOR' as const,
      username: 'danilo-gomes',
      bio: 'Especialista em UX/UI e design de produtos digitais',
      whatsapp: '+5511666666666',
      gender: 'male',
      birthDate: new Date('1988-03-12'),
      completedOnboarding: true,
      settings: {
        theme: 'light',
        notifications: true,
        language: 'pt-BR',
      },
    },
    {
      name: 'Adriano Vargas',
      email: 'adriano@supersquad.app',
      password: '123456',
      role: 'EDITOR' as const,
      username: 'adriano-vargas',
      bio: 'Analista de dados e especialista em business intelligence',
      whatsapp: '+5511555555555',
      gender: 'male',
      birthDate: new Date('1987-11-25'),
      completedOnboarding: true,
      settings: {
        theme: 'dark',
        notifications: false,
        language: 'pt-BR',
      },
    },
  ];

  for (const userData of usersData) {
    try {
      console.log(
        `🔄 Processando usuário: ${userData.name} (${userData.email})`,
      );

      // Primeiro, verificar se o usuário já existe no Supabase
      const { data: existingUser } = await supabase.auth.admin.listUsers();
      const userExists = existingUser.users.find(
        (u: any) => u.email === userData.email,
      );

      let supabaseUser: any = null;

      if (userExists) {
        console.log(`⚠️ Usuário já existe no Supabase: ${userData.email}`);
        supabaseUser = userExists;
      } else {
        // Criar usuário no Supabase
        supabaseUser = await createSupabaseUser(supabase, userData);
      }

      if (!supabaseUser) {
        console.error(
          `❌ Falha ao criar/obter usuário no Supabase: ${userData.email}`,
        );
        continue; // Pular este usuário
      }

      // Usar o ID do Supabase para o profile
      const userId = supabaseUser.id;

      console.log(`📝 Criando profile com ID do Supabase: ${userId}`);

      // Verificar se o profile já existe pelo username
      const existingProfile = await prisma.profile.findFirst({
        where: {
          OR: [{ email: userData.email }, { username: userData.username }],
        },
      });

      let profile;
      if (existingProfile) {
        // Atualizar profile existente
        profile = await prisma.profile.update({
          where: { id: existingProfile.id },
          data: {
            id: userId,
            name: userData.name,
            displayName: userData.name,
            role: userData.role,
            username: userData.username,
            bio: userData.bio,
            whatsapp: userData.whatsapp,
            gender: userData.gender,
            birthDate: userData.birthDate,
            completedOnboarding: userData.completedOnboarding,
            emailConfirmed: true,
            settings: userData.settings,
          },
        });
      } else {
        // Criar novo profile
        profile = await prisma.profile.create({
          data: {
            id: userId, // Usar o ID do Supabase
            name: userData.name,
            displayName: userData.name,
            email: userData.email,
            role: userData.role,
            username: userData.username,
            bio: userData.bio,
            whatsapp: userData.whatsapp,
            gender: userData.gender,
            birthDate: userData.birthDate,
            completedOnboarding: userData.completedOnboarding,
            emailConfirmed: true,
            settings: userData.settings,
          },
        });
      }

      createdProfiles.push(profile);
      console.log(
        `✅ Usuário criado com sucesso: ${profile.name} (ID: ${profile.id})`,
      );
    } catch (error) {
      console.error(`❌ Erro ao criar usuário ${userData.name}:`, error);
    }
  }

  return createdProfiles;
};

// Função principal para executar todo o seed
export const runCompleteSeed = async () => {
  try {
    console.log('🚀 Iniciando seed completo...');

    // 1. Criar usuários
    const profiles = await seedUsers();
    console.log(`✅ ${profiles.length} usuários criados`);

    // 2. Criar workspaces
    const workspaces = await createWorkspaces(profiles);
    console.log(`✅ ${workspaces.length} workspaces criados`);

    // 3. Criar agentes
    const agents = await createAgents(workspaces, profiles);
    console.log(`✅ ${agents.length} agentes criados`);

    // 4. Criar tasks
    const tasks = await createTasks(agents, workspaces);
    console.log(`✅ ${tasks.length} tasks criadas`);

    // 5. Associar workspaces aos usuários
    await associateWorkspacesToUsers(workspaces, profiles);
    console.log('✅ Workspaces associados aos usuários');

    console.log('🎉 Seed completo finalizado com sucesso!');
    console.log(`📊 Resumo:`);
    console.log(`   - ${profiles.length} usuários`);
    console.log(`   - ${workspaces.length} workspaces`);
    console.log(`   - ${agents.length} agentes`);
    console.log(`   - ${tasks.length} tasks`);

    return {
      profiles,
      workspaces,
      agents,
      tasks,
    };
  } catch (error) {
    console.error('❌ Erro no seed completo:', error);
    throw error;
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  runCompleteSeed()
    .then(() => {
      console.log('✅ Seed completo concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro no seed:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
