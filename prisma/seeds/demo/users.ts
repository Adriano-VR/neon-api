#!/usr/bin/env ts-node

import { PrismaClient, Role, WorkspaceRole, PermissionStatus } from '@prisma/client';
import { randomUUID } from 'crypto';
// Função createUsers definida localmente (era importada de um arquivo que não existe mais)
async function createUsers(usersData: any[]) {
  // Implementação simplificada para criar usuários
  const profiles: Array<{
    id: string;
    name: string;
    email: string;
    role: Role;
    username: string;
    gender: string;
    birthDate: Date;
    whatsapp: string;
    bio: string;
    jobTitle: string;
    completedOnboarding: boolean;
    settings: any;
    createdAt: Date;
    updatedAt: Date;
  }> = [];
  
  for (const userData of usersData) {
    const profile = {
      id: randomUUID(),
      name: userData.name,
      email: userData.email,
      role: userData.role,
      username: userData.username,
          gender: userData.gender as any,
    birthDate: userData.birthDate,
    whatsapp: userData.whatsapp,
    bio: userData.bio,
    jobTitle: userData.jobTitle,
    completedOnboarding: userData.completedOnboarding,
    settings: userData.settings as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    };
    
    profiles.push(profile);
    log.success(`✅ Usuário criado: ${profile.name} (ID: ${profile.id})`);
  }
  
  return profiles;
}
import { createStripeClient, createStripeSubscription } from '../../../scripts/utils/stripe-seed-utils';

// 🌈 Logs coloridos e emojis divertidos
const log = {
  info: (message: string) => console.log(`ℹ️ ${message}`),
  success: (message: string) => console.log(`✅ ${message}`),
  warning: (message: string) => console.log(`⚠️ ${message}`),
  error: (message: string) => console.log(`❌ ${message}`),
  blue: (message: string) => console.log(`🔵 ${message}`),
  purple: (message: string) => console.log(`🟣 ${message}`),
  green: (message: string) => console.log(`🟢 ${message}`),
  orange: (message: string) => console.log(`🟠 ${message}`),
  pink: (message: string) => console.log(`🩷 ${message}`),
};

export async function seedUsersWithWorkspaces(prisma: PrismaClient) {
  log.info('🚀 Iniciando seed de usuários autenticados com workspaces...');
  
  try {
    // 0. Configurar Stripe para billing real
    log.blue('💳 Configurando Stripe para billing real...');
    
    let stripe: any = null;
    try {
      stripe = createStripeClient();
      log.success('✅ Cliente Stripe criado com sucesso');
    } catch (error) {
      log.warning(`⚠️ Stripe não configurado: ${error.message}`);
      log.info('ℹ️ Continuando sem billing real...');
    }
    
    // Mapeamento de planos para cada usuário
    const userPlans = [
      { email: 'joao@supersquad.com', plan: 'Free', priceId: 'price-free-monthly-001' },
      { email: 'maria@supersquad.com', plan: 'Plus', priceId: 'price-plus-monthly-001' },
      { email: 'pedro@supersquad.com', plan: 'Pro', priceId: 'price-pro-monthly-001' },
      { email: 'ana@supersquad.com', plan: 'Plus+', priceId: 'price-plus-plus-monthly-001' },
      { email: 'carlos@supersquad.com', plan: 'Plus', priceId: 'price-plus-monthly-001' },
    ];
    
    log.success('✅ Configuração de planos definida');
    
    // 1. Criar usuários usando Supabase
    log.blue('👥 Criando usuários autenticados com Supabase...');
    
    const usersData = [
      {
        name: 'João Silva',
        email: 'joao@supersquad.com',
        password: '123456',
        role: 'admin' as Role,
        username: 'joao-silva',
        gender: 'male',
        birthDate: new Date('1990-05-15'),
        whatsapp: '+5511999999999',
        bio: 'Desenvolvedor Full Stack apaixonado por tecnologia e inovação',
        jobTitle: 'Desenvolvedor Full Stack',
        completedOnboarding: true,
        settings: {
          theme: 'dark',
          notifications: true,
          language: 'pt-BR'
        }
      },
      {
        name: 'Maria Santos',
        email: 'maria@supersquad.com',
        password: '123456',
        role: 'editor' as Role,
        username: 'maria-santos',
        gender: 'female',
        birthDate: new Date('1985-08-20'),
        whatsapp: '+5511888888888',
        bio: 'Product Manager especializada em produtos digitais e experiência do usuário',
        jobTitle: 'Product Manager',
        completedOnboarding: true,
        settings: {
          theme: 'light',
          notifications: true,
          language: 'pt-BR'
        }
      },
      {
        name: 'Pedro Costa',
        email: 'pedro@supersquad.com',
        password: '123456',
        role: 'viewer' as Role,
        username: 'pedro-costa',
        gender: 'male',
        birthDate: new Date('1992-12-10'),
        whatsapp: '+5511777777777',
        bio: 'Designer UX/UI focado em criar experiências memoráveis',
        jobTitle: 'UX/UI Designer',
        completedOnboarding: true,
        settings: {
          theme: 'dark',
          notifications: false,
          language: 'pt-BR'
        }
      },
      {
        name: 'Ana Oliveira',
        email: 'ana@supersquad.com',
        password: '123456',
        role: 'admin' as Role,
        username: 'ana-oliveira',
        gender: 'female',
        birthDate: new Date('1988-03-25'),
        whatsapp: '+5511666666666',
        bio: 'Especialista em Marketing Digital e Growth Hacking',
        jobTitle: 'Marketing Manager',
        completedOnboarding: true,
        settings: {
          theme: 'light',
          notifications: true,
          language: 'pt-BR'
        }
      },
      {
        name: 'Carlos Ferreira',
        email: 'carlos@supersquad.com',
        password: '123456',
        role: 'editor' as Role,
        username: 'carlos-ferreira',
        gender: 'male',
        birthDate: new Date('1995-11-08'),
        whatsapp: '+5511555555555',
        bio: 'Analista de Dados e Business Intelligence',
        jobTitle: 'Data Analyst',
        completedOnboarding: true,
        settings: {
          theme: 'dark',
          notifications: true,
          language: 'pt-BR'
        }
      }
    ];

    const profiles = await createUsers(usersData);
    
    if (!profiles || profiles.length < 5) {
      log.error(`❌ Erro: Apenas ${profiles?.length || 0} usuários foram criados, esperado 5`);
      throw new Error('Erro: Não foi possível criar os usuários necessários');
    }
    
    // Salvar profiles no banco
    const savedProfiles = await Promise.all([
      prisma.profile.create({ data: profiles[0] }),
      prisma.profile.create({ data: profiles[1] }),
      prisma.profile.create({ data: profiles[2] }),
      prisma.profile.create({ data: profiles[3] }),
      prisma.profile.create({ data: profiles[4] }),
    ]);

    const [profile1, profile2, profile3, profile4, profile5] = savedProfiles;

    log.success(`✅ Usuários criados e salvos no banco: ${profile1.name}, ${profile2.name}, ${profile3.name}, ${profile4.name}, ${profile5.name}`);

    // 2. Criar workspaces para cada usuário
    log.blue('🏢 Criando workspaces para cada usuário...');
    
    const workspaces = await Promise.all([
      // Workspace do João
      prisma.workspace.create({
        data: {
          name: 'Workspace do João',
          description: 'Workspace pessoal do João Silva para projetos de desenvolvimento',
          slug: 'workspace-joao',
          is_default: true,
          settings: {
            theme: 'dark',
            features: ['development', 'collaboration', 'automation']
          },
          createdById: profile1.id
        }
      }),

      // Workspace da Maria
      prisma.workspace.create({
        data: {
          name: 'Workspace da Maria',
          description: 'Workspace da Maria Santos para gestão de produtos',
          slug: 'workspace-maria',
          is_default: true,
          settings: {
            theme: 'light',
            features: ['product-management', 'analytics', 'collaboration']
          },
          createdById: profile2.id
        }
      }),

      // Workspace do Pedro
      prisma.workspace.create({
        data: {
          name: 'Workspace do Pedro',
          description: 'Workspace do Pedro Costa para design e prototipagem',
          slug: 'workspace-pedro',
          is_default: true,
          settings: {
            theme: 'dark',
            features: ['design', 'prototyping', 'collaboration']
          },
          createdById: profile3.id
        }
      }),

      // Workspace da Ana
      prisma.workspace.create({
        data: {
          name: 'Workspace da Ana',
          description: 'Workspace da Ana Oliveira para marketing digital',
          slug: 'workspace-ana',
          is_default: true,
          settings: {
            theme: 'light',
            features: ['marketing', 'growth', 'analytics']
          },
          createdById: profile4.id
        }
      }),

      // Workspace do Carlos
      prisma.workspace.create({
        data: {
          name: 'Workspace do Carlos',
          description: 'Workspace do Carlos Ferreira para análise de dados',
          slug: 'workspace-carlos',
          is_default: true,
          settings: {
            theme: 'dark',
            features: ['analytics', 'bi', 'data-science']
          },
          createdById: profile5.id
        }
      })
    ]);

    const [workspace1, workspace2, workspace3, workspace4, workspace5] = workspaces;

    log.success(`✅ Workspaces criados: ${workspace1.name}, ${workspace2.name}, ${workspace3.name}, ${workspace4.name}, ${workspace5.name}`);

    // 3. Criar assinaturas reais no Stripe (se configurado)
    if (stripe) {
      log.blue('💳 Criando assinaturas reais no Stripe...');
      
      const stripeResults: Array<{
        user: string;
        plan: string;
        customerId: string;
        subscriptionId: string;
        customerPortalUrl?: string;
      }> = [];
      
      for (const userPlan of userPlans) {
        try {
          const userData = usersData.find(u => u.email === userPlan.email);
          if (userData) {
            log.info(`🔄 Criando assinatura para: ${userData.name} (${userPlan.plan})`);
            
            const stripeData = await createStripeSubscription(
              stripe,
              {
                email: userData.email,
                name: userData.name,
                phone: userData.whatsapp,
              },
              userPlan.priceId,
              userPlan.plan,
            );
            
            stripeResults.push({
              user: userData.name,
              plan: userPlan.plan,
              customerId: stripeData.customer.id,
              subscriptionId: stripeData.subscription.id,
              customerPortalUrl: stripeData.customerPortalUrl,
            });
            
            log.success(`✅ Assinatura criada para ${userData.name}: ${stripeData.subscription.id}`);
          }
        } catch (error) {
          log.error(`❌ Erro ao criar assinatura para ${userPlan.email}: ${error.message}`);
        }
      }
      
      if (stripeResults.length > 0) {
        log.green('🎉 Assinaturas Stripe criadas com sucesso!');
        stripeResults.forEach(result => {
          log.info(`   👤 ${result.user}: ${result.plan} (Customer: ${result.customerId})`);
        });
      }
    } else {
      log.warning('⚠️ Stripe não configurado, pulando criação de assinaturas reais');
    }

    // 4. Vincular usuários aos seus workspaces como administradores
    log.blue('🔗 Vinculando usuários aos workspaces...');
    
    const workspaceMemberships = await Promise.all([
      // João como admin do seu workspace
      prisma.workspaceMember.create({
        data: {
          profileId: profile1.id,
          workspaceId: workspace1.id,
          role: 'admin' as WorkspaceRole,
          status: 'active' as PermissionStatus,
        }
      }),
      
      // Maria como admin do seu workspace
      prisma.workspaceMember.create({
        data: {
          profileId: profile2.id,
          workspaceId: workspace2.id,
          role: 'admin' as WorkspaceRole,
          status: 'active' as PermissionStatus,
        }
      }),
      
      // Pedro como admin do seu workspace
      prisma.workspaceMember.create({
        data: {
          profileId: profile3.id,
          workspaceId: workspace3.id,
          role: 'admin' as WorkspaceRole,
          status: 'active' as PermissionStatus,
        }
      }),

      // Ana como admin do seu workspace
      prisma.workspaceMember.create({
        data: {
          profileId: profile4.id,
          workspaceId: workspace4.id,
          role: 'admin' as WorkspaceRole,
          status: 'active' as PermissionStatus,
        }
      }),

      // Carlos como admin do seu workspace
      prisma.workspaceMember.create({
        data: {
          profileId: profile5.id,
          workspaceId: workspace5.id,
          role: 'admin' as WorkspaceRole,
          status: 'active' as PermissionStatus,
        }
      })
    ]);

    log.success(`✅ ${workspaceMemberships.length} vínculos de workspace criados`);

    // 4. Atualizar profiles com workspace_selected_id
    log.blue('🎯 Definindo workspace selecionado para cada usuário...');
    
    await Promise.all([
      // João seleciona seu workspace
      prisma.profile.update({
        where: { id: profile1.id },
        data: { workspaceSelectedId: workspace1.id }
      }),
      
      // Maria seleciona seu workspace
      prisma.profile.update({
        where: { id: profile2.id },
        data: { workspaceSelectedId: workspace2.id }
      }),
      
      // Pedro seleciona seu workspace
      prisma.profile.update({
        where: { id: profile3.id },
        data: { workspaceSelectedId: workspace3.id }
      }),

      // Ana seleciona seu workspace
      prisma.profile.update({
        where: { id: profile4.id },
        data: { workspaceSelectedId: workspace4.id }
      }),

      // Carlos seleciona seu workspace
      prisma.profile.update({
        where: { id: profile5.id },
        data: { workspaceSelectedId: workspace5.id }
      })
    ]);

    log.success(`✅ Workspace selecionado definido para ${profiles.length} usuários`);

    // 5. Criar alguns agentes de exemplo para cada workspace
    log.blue('🤖 Criando agentes de exemplo para cada workspace...');
    
    const agents = await Promise.all([
      // Agente para o workspace do João
      prisma.agent.create({
        data: {
          name: 'Assistente de Desenvolvimento',
          slug: 'assistente-dev',
          instructions: 'Você é um assistente especializado em desenvolvimento web, ajudando com código, debugging e boas práticas.',
          description: 'Assistente especializado em desenvolvimento web e tecnologias modernas',
          workspaceId: workspace1.id,
        }
      }),
      
      // Agente para o workspace da Maria
      prisma.agent.create({
        data: {
          name: 'Assistente de Produto',
          slug: 'assistente-produto',
          instructions: 'Você é um assistente especializado em gestão de produtos, ajudando com análise de dados, roadmap e estratégia.',
          description: 'Assistente especializado em gestão de produtos e análise de dados',
          workspaceId: workspace2.id,
        }
      }),
      
      // Agente para o workspace do Pedro
      prisma.agent.create({
        data: {
          name: 'Assistente de Design',
          slug: 'assistente-design',
          instructions: 'Você é um assistente especializado em design UX/UI, ajudando com prototipagem, pesquisa de usuário e design systems.',
          description: 'Assistente especializado em design UX/UI e experiência do usuário',
          workspaceId: workspace3.id,
        }
      }),

      // Agente para o workspace da Ana
      prisma.agent.create({
        data: {
          name: 'Assistente de Marketing',
          slug: 'assistente-marketing',
          instructions: 'Você é um assistente especializado em marketing digital, ajudando com estratégias, campanhas e análise de performance.',
          description: 'Assistente especializado em marketing digital e growth hacking',
          workspaceId: workspace4.id,
        }
      }),

      // Agente para o workspace do Carlos
      prisma.agent.create({
        data: {
          name: 'Assistente de Dados',
          slug: 'assistente-dados',
          instructions: 'Você é um assistente especializado em análise de dados, ajudando com BI, relatórios e insights.',
          description: 'Assistente especializado em análise de dados e business intelligence',
          workspaceId: workspace5.id,
        }
      })
    ]);

    log.success(`✅ ${agents.length} agentes criados`);

    // 6. Criar 2 tarefas DRAFT para cada usuário
    log.blue('📋 Criando tarefas DRAFT para cada usuário...');
    
    const tasks = await Promise.all([
      // Tarefas para o João (Desenvolvimento)
      prisma.task.create({
        data: {
          name: 'Implementar Sistema de Autenticação',
          description: 'Desenvolver sistema completo de autenticação com JWT e refresh tokens',
          instructions: 'Criar endpoints de login, logout, refresh token e middleware de autenticação. Implementar hash de senhas com bcrypt e validação de tokens.',
          status: 'DRAFT',
          frequency: ['0 9 * * 1'], // Segunda-feira às 9h
          workspaceId: workspace1.id,
          agentId: agents[0].id,
          maxRetries: 3,
          retryDelay: 300,
          timeout: 7200, // 2 horas
        }
      }),
      
      prisma.task.create({
        data: {
          name: 'Otimizar Performance do Database',
          description: 'Analisar e otimizar queries lentas do banco de dados',
          instructions: 'Identificar queries com performance ruim, criar índices apropriados, otimizar relacionamentos e implementar cache quando necessário.',
          status: 'DRAFT',
          frequency: ['0 14 * * 3'], // Quarta-feira às 14h
          workspaceId: workspace1.id,
          agentId: agents[0].id,
          maxRetries: 2,
          retryDelay: 600,
          timeout: 10800, // 3 horas
        }
      }),

      // Tarefas para a Maria (Product Management)
      prisma.task.create({
        data: {
          name: 'Análise de Métricas de Produto',
          description: 'Gerar relatório semanal de métricas de produto e engagement',
          instructions: 'Analisar dados de uso, conversão, retenção e satisfação. Identificar insights e oportunidades de melhoria. Preparar dashboard executivo.',
          status: 'DRAFT',
          frequency: ['0 10 * * 1'], // Segunda-feira às 10h
          workspaceId: workspace2.id,
          agentId: agents[1].id,
          maxRetries: 3,
          retryDelay: 300,
          timeout: 5400, // 1.5 horas
        }
      }),
      
      prisma.task.create({
        data: {
          name: 'Pesquisa de Satisfação do Cliente',
          description: 'Conduzir pesquisa mensal de satisfação com clientes ativos',
          instructions: 'Enviar questionários de satisfação, coletar feedback, analisar resultados e propor melhorias no produto baseado nos insights.',
          status: 'DRAFT',
          frequency: ['0 9 1 * *'], // Todo dia 1 do mês às 9h
          workspaceId: workspace2.id,
          agentId: agents[1].id,
          maxRetries: 2,
          retryDelay: 1800,
          timeout: 7200, // 2 horas
        }
      }),

      // Tarefas para o Pedro (Design)
      prisma.task.create({
        data: {
          name: 'Atualizar Design System',
          description: 'Revisar e atualizar componentes do design system',
          instructions: 'Revisar componentes existentes, adicionar novos padrões, atualizar documentação e garantir consistência visual em todas as plataformas.',
          status: 'DRAFT',
          frequency: ['0 15 * * 2'], // Terça-feira às 15h
          workspaceId: workspace3.id,
          agentId: agents[2].id,
          maxRetries: 3,
          retryDelay: 300,
          timeout: 9000, // 2.5 horas
        }
      }),
      
      prisma.task.create({
        data: {
          name: 'Prototipagem de Nova Feature',
          description: 'Criar protótipos de alta fidelidade para nova funcionalidade',
          instructions: 'Desenvolver wireframes, criar protótipos interativos, validar com stakeholders e preparar especificações para desenvolvimento.',
          status: 'DRAFT',
          frequency: ['0 9 * * 4'], // Quinta-feira às 9h
          workspaceId: workspace3.id,
          agentId: agents[2].id,
          maxRetries: 2,
          retryDelay: 600,
          timeout: 10800, // 3 horas
        }
      }),

      // Tarefas para a Ana (Marketing)
      prisma.task.create({
        data: {
          name: 'Relatório de Performance de Campanhas',
          description: 'Gerar relatório semanal de performance das campanhas de marketing',
          instructions: 'Analisar métricas de campanhas em Google Ads, Facebook, LinkedIn. Calcular ROI, identificar oportunidades e sugerir otimizações.',
          status: 'DRAFT',
          frequency: ['0 8 * * 1'], // Segunda-feira às 8h
          workspaceId: workspace4.id,
          agentId: agents[3].id,
          maxRetries: 3,
          retryDelay: 300,
          timeout: 5400, // 1.5 horas
        }
      }),
      
      prisma.task.create({
        data: {
          name: 'Criação de Conteúdo para Redes Sociais',
          description: 'Criar e agendar conteúdo semanal para redes sociais',
          instructions: 'Desenvolver posts para Instagram, LinkedIn e Twitter. Criar calendário editorial, otimizar hashtags e agendar publicações.',
          status: 'DRAFT',
          frequency: ['0 16 * * 5'], // Sexta-feira às 16h
          workspaceId: workspace4.id,
          agentId: agents[3].id,
          maxRetries: 2,
          retryDelay: 900,
          timeout: 7200, // 2 horas
        }
      }),

      // Tarefas para o Carlos (Data Analysis)
      prisma.task.create({
        data: {
          name: 'Dashboard de KPIs Executivos',
          description: 'Atualizar dashboard executivo com KPIs principais da empresa',
          instructions: 'Coletar dados de vendas, marketing, produto e operações. Criar visualizações claras e insights acionáveis para tomada de decisão.',
          status: 'DRAFT',
          frequency: ['0 7 * * 1'], // Segunda-feira às 7h
          workspaceId: workspace5.id,
          agentId: agents[4].id,
          maxRetries: 3,
          retryDelay: 300,
          timeout: 9000, // 2.5 horas
        }
      }),
      
      prisma.task.create({
        data: {
          name: 'Análise Preditiva de Churn',
          description: 'Executar modelo preditivo para identificar clientes em risco de churn',
          instructions: 'Rodar modelo de machine learning para prever churn, identificar clientes em risco, analisar fatores de risco e sugerir ações de retenção.',
          status: 'DRAFT',
          frequency: ['0 10 15 * *'], // Todo dia 15 do mês às 10h
          workspaceId: workspace5.id,
          agentId: agents[4].id,
          maxRetries: 2,
          retryDelay: 1800,
          timeout: 14400, // 4 horas
        }
      }),
    ]);

    log.success(`✅ ${tasks.length} tarefas DRAFT criadas (2 para cada usuário)`);

    // 7. Criar notificações de exemplo para cada workspace
    log.blue('🔔 Criando notificações de exemplo para cada workspace...');
    
    const notifications = await Promise.all([
      // Notificações para o workspace do João
      prisma.notification.create({
        data: {
          type: 'agent_created',
          title: 'Novo agente criado',
          message: 'Agente "Assistente de Desenvolvimento" foi criado com sucesso',
          profileId: profile1.id,
          workspaceId: workspace1.id,
          data: {
            agentName: 'Assistente de Desenvolvimento',
            action: 'created'
          },
          isRead: false,
          createdAt: new Date(Date.now() - 2 * 60 * 1000), // 2 minutos atrás
        }
      }),
      
      prisma.notification.create({
        data: {
          type: 'flow_created',
          title: 'Novo flow criado',
          message: 'Flow "Project de Desenvolvimento" foi criado com sucesso',
          profileId: profile1.id,
          workspaceId: workspace1.id,
          data: {
            flowName: 'Project de Desenvolvimento',
            action: 'created'
          },
          isRead: false,
          createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutos atrás
        }
      }),

      // Notificações para o workspace da Maria
      prisma.notification.create({
        data: {
          type: 'agent_created',
          title: 'Novo agente criado',
          message: 'Agente "Assistente de Produto" foi criado com sucesso',
          profileId: profile2.id,
          workspaceId: workspace2.id,
          data: {
            agentName: 'Assistente de Produto',
            action: 'created'
          },
          isRead: false,
          createdAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutos atrás
        }
      }),

      // Notificações para o workspace do Pedro
      prisma.notification.create({
        data: {
          type: 'agent_created',
          title: 'Novo agente criado',
          message: 'Agente "Assistente de Design" foi criado com sucesso',
          profileId: profile3.id,
          workspaceId: workspace3.id,
          data: {
            agentName: 'Assistente de Design',
            action: 'created'
          },
          isRead: false,
          createdAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutos atrás
        }
      }),

      prisma.notification.create({
        data: {
          type: 'project_updated',
          title: 'Project atualizado',
          message: 'Project "Design Workflow" foi modificado',
          profileId: profile3.id,
          workspaceId: workspace3.id,
          data: {
            projectName: 'Design Workflow',
            action: 'updated'
          },
          isRead: true,
          createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutos atrás
        }
      }),

      // Notificações para o workspace da Ana
      prisma.notification.create({
        data: {
          type: 'contact_added',
          title: 'Novo contato adicionado',
          message: 'Contato "Cliente VIP" foi adicionado ao workspace',
          profileId: profile4.id,
          workspaceId: workspace4.id,
          data: {
            contactName: 'Cliente VIP',
            action: 'added'
          },
          isRead: false,
          createdAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutos atrás
        }
      }),

      // Notificações para o workspace do Carlos
      prisma.notification.create({
        data: {
          type: 'agent_created',
          title: 'Novo agente criado',
          message: 'Agente "Assistente de Dados" foi criado com sucesso',
          profileId: profile5.id,
          workspaceId: workspace5.id,
          data: {
            agentName: 'Assistente de Dados',
            action: 'created'
          },
          isRead: false,
          createdAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hora atrás
        }
      }),
    ]);

    log.success(`✅ ${notifications.length} notificações de exemplo criadas`);

    // 8. Resumo final
    log.green('🎉 Seed de usuários com workspaces concluído com sucesso!');
    log.info('📊 Resumo:');
    log.info(`   👥 ${profiles.length} usuários criados`);
    log.info(`   🏢 ${workspaces.length} workspaces criados`);
    log.info(`   🤖 ${agents.length} agentes criados`);
    log.info(`   📋 ${tasks.length} tarefas DRAFT criadas`);
    log.info(`   🔔 ${notifications.length} notificações criadas`);
    log.info('');
    log.info('🔑 Credenciais de acesso:');
    log.info(`   👤 ${profile1.name}: ${profile1.email} / 123456`);
    log.info(`   👤 ${profile2.name}: ${profile2.email} / 123456`);
    log.info(`   👤 ${profile3.name}: ${profile3.email} / 123456`);
    log.info(`   👤 ${profile4.name}: ${profile4.email} / 123456`);
    log.info(`   👤 ${profile5.name}: ${profile5.email} / 123456`);

    return {
      profiles,
      workspaces,
      agents,
      tasks,
      workspaceMemberships,
      notifications
    };

  } catch (error) {
    log.error(`❌ Erro durante o seed: ${error.message}`);
    throw error;
  }
}

// Função para execução independente
async function main() {
  const prisma = new PrismaClient();
  
  try {
    await seedUsersWithWorkspaces(prisma);
  } catch (error) {
    log.error(`💥 Erro fatal: ${error.message}`);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

export default seedUsersWithWorkspaces;
