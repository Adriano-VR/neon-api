#!/usr/bin/env ts-node

import { PrismaClient, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

export const seedTasks = async (workspaces: any[], profiles: any[]) => {
  // Encontrar o primeiro workspace disponível
  const targetWorkspace = workspaces.find((w) => w.slug);
  
  if (!targetWorkspace) {
    throw new Error('Nenhum workspace encontrado');
  }

  console.log(`📋 Criando tasks para o workspace ${targetWorkspace.name}...`);

  // Encontrar perfis para atribuir as tarefas
  let availableProfiles = profiles.filter(
    (p) => p.workspaceSelectedId === targetWorkspace.id,
  );

  if (availableProfiles.length === 0) {
    // Se não encontrar perfis com workspaceSelectedId, usar todos os perfis disponíveis
    console.log(
      '⚠️ Nenhum perfil com workspace selecionado encontrado, usando todos os perfis disponíveis',
    );
    availableProfiles = profiles;
  }

  // Encontrar projetos para associar as tarefas
  const projects = await prisma.project.findMany({
    where: { workspaceId: targetWorkspace.id },
  });

  if (projects.length === 0) {
    throw new Error(`Nenhum projeto encontrado no workspace ${targetWorkspace.name}`);
  }

  // Mapear projetos por nome (dinâmico baseado no workspace)
  const projectMap = {
    marketing: projects.find((p) => p.name === 'Marketing Digital'),
    sales: projects.find((p) => p.name === `Funil ${targetWorkspace.name}`),
    support: projects.find((p) => p.name === 'Suporte ao Cliente'),
    tasks: projects.find((p) => p.name === 'Tarefas do Projeto'),
    agents: projects.find((p) => p.name === 'Desenvolvimento de Agentes'),
  };

  // 1. Tasks de Marketing Digital
  const marketingTasks = [
    {
      name: 'Minerar leads qualificados',
      description:
        'Identificar e prospectar leads potenciais através de pesquisa de mercado, LinkedIn, eventos e outras fontes',
      instructions: 'Realizar pesquisa de mercado e identificar leads potenciais',
      status: TaskStatus.IN_PROGRESS,
      projectId: projectMap.marketing?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Primeiro contato com raw contacts',
      description:
        'Realizar primeiro contato com leads identificados através do whatsapp',
      instructions: `
      1. pegue o primeiro "raw contact" do workspace supersquad.
      2. verifique se já existe um contact para o mesmo phone do raw-contact. Caso exista, delete o "raw contact" permanentemente e volte ao passo 1.
      3. Crie um novo contato.
      4. Crie uma nova thread para no novo contato.
      5. Mova para a lista "Leads".
      6. Adicione a Tag "alta-prioridade" na thread.
      7. Por ultimo, delete o proprio "raw-contact" definitivamente.
      `,
      status: TaskStatus.PENDING,
      projectId: projectMap.marketing?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Produção de Conteúdo',
      description:
        'Criar conteúdo para blog, redes sociais e materiais de marketing (posts, artigos, infográficos)',
      instructions: 'Criar conteúdo para marketing digital',
      status: TaskStatus.IN_PROGRESS,
      projectId: projectMap.marketing?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Gestão de campanhas de tráfego pago',
      description:
        'Otimizar campanhas de Google Ads, Facebook Ads e LinkedIn para aumentar conversões',
      instructions: 'Otimizar campanhas de tráfego pago',
      status: TaskStatus.PENDING,
      projectId: projectMap.marketing?.id,
      workspaceId: targetWorkspace.id,
    },
  ];

  // 2. Tasks de Vendas
  const salesTasks = [
    {
      name: 'Qualificar leads do funil',
      description:
        'Analisar e qualificar leads que entraram no funil de vendas, identificar oportunidades',
      instructions: 'Analisar e qualificar leads do funil de vendas',
      status: TaskStatus.IN_PROGRESS,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Preparar propostas comerciais',
      description:
        'Desenvolver propostas personalizadas para leads qualificados com base em suas necessidades',
      instructions: 'Desenvolver propostas comerciais personalizadas',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Negociação e fechamento',
      description:
        'Conduzir reuniões de negociação, resolver objeções e fechar contratos',
      instructions: 'Conduzir negociações e fechar contratos',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },
  ];

  // 2.1 Tasks de Follow-up WhatsApp por Estágio e Dias
  const followUpWhatsAppTasks = [
    // ESTÁGIO: PROSPECÇÃO (1-3 dias)
    {
      name: 'Follow-up WhatsApp - Prospecção (1 dia)',
      description:
        'Primeiro contato via WhatsApp com leads em estágio de prospecção após 1 dia sem retorno',
      instructions: 'Enviar mensagem personalizada via WhatsApp para leads em prospecção, verificar interesse e agendar próxima ação',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Follow-up WhatsApp - Prospecção (3 dias)',
      description:
        'Segundo contato via WhatsApp com leads em estágio de prospecção após 3 dias sem retorno',
      instructions: 'Reenviar proposta inicial via WhatsApp, oferecer demonstração gratuita e agendar call de qualificação',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: QUALIFICAÇÃO (7 dias)
    {
      name: 'Follow-up WhatsApp - Qualificação (7 dias)',
      description:
        'Follow-up via WhatsApp com leads qualificados após 7 dias sem retorno',
      instructions: 'Enviar mensagem de follow-up com case de sucesso, verificar disponibilidade para reunião e qualificar necessidade',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: APRESENTAÇÃO (15 dias)
    {
      name: 'Follow-up WhatsApp - Apresentação (15 dias)',
      description:
        'Follow-up via WhatsApp com leads em estágio de apresentação após 15 dias sem retorno',
      instructions: 'Reenviar apresentação via WhatsApp, oferecer nova demonstração e verificar feedback sobre a solução',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: NEGOCIAÇÃO (30 dias)
    {
      name: 'Follow-up WhatsApp - Negociação (30 dias)',
      description:
        'Follow-up via WhatsApp com leads em negociação após 30 dias sem retorno',
      instructions: 'Enviar mensagem de follow-up com proposta revisada, verificar objeções e agendar reunião de negociação',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: FECHAMENTO (15 dias)
    {
      name: 'Follow-up WhatsApp - Fechamento (15 dias)',
      description:
        'Follow-up via WhatsApp com leads em estágio de fechamento após 15 dias sem retorno',
      instructions: 'Enviar mensagem final de follow-up, oferecer desconto por tempo limitado e agendar assinatura do contrato',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: PÓS-VENDA (7 dias)
    {
      name: 'Follow-up WhatsApp - Pós-venda (7 dias)',
      description:
        'Follow-up via WhatsApp com clientes após 7 dias da compra para verificar satisfação',
      instructions: 'Enviar mensagem de agradecimento, verificar satisfação com o produto/serviço e oferecer suporte adicional',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: REATIVAÇÃO (30 dias)
    {
      name: 'Follow-up WhatsApp - Reativação (30 dias)',
      description:
        'Follow-up via WhatsApp com leads frios após 30 dias sem contato para reativação',
      instructions: 'Enviar mensagem de reativação com nova proposta, atualizações do produto e oferta especial de retorno',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: UPSELL (15 dias)
    {
      name: 'Follow-up WhatsApp - Upsell (15 dias)',
      description:
        'Follow-up via WhatsApp com clientes ativos após 15 dias para oportunidades de upsell',
      instructions: 'Enviar mensagem sobre novos recursos, planos superiores e agendar demonstração de upgrade',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },

    // ESTÁGIO: REFERÊNCIAS (7 dias)
    {
      name: 'Follow-up WhatsApp - Referências (7 dias)',
      description:
        'Follow-up via WhatsApp com clientes satisfeitos após 7 dias para solicitar referências',
      instructions: 'Enviar mensagem solicitando indicações, oferecer benefícios por referências e agendar call de networking',
      status: TaskStatus.PENDING,
      projectId: projectMap.sales?.id,
      workspaceId: targetWorkspace.id,
    },
  ];

  // 3. Tasks de Suporte
  const supportTasks = [
    {
      name: 'Atender tickets de suporte',
      description:
        'Responder e resolver solicitações de suporte técnico dos clientes',
      instructions: 'Atender e resolver tickets de suporte',
      status: TaskStatus.IN_PROGRESS,
      projectId: projectMap.support?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Criar documentação de suporte',
      description:
        'Desenvolver e atualizar documentação técnica e guias de usuário',
      instructions: 'Criar documentação técnica de suporte',
      status: TaskStatus.PENDING,
      projectId: projectMap.support?.id,
      workspaceId: targetWorkspace.id,
    },
  ];

  // 4. Tasks de Desenvolvimento
  const developmentTasks = [
    {
      name: 'Configurar novos agentes de IA',
      description:
        'Criar e configurar novos agentes especializados para diferentes áreas do negócio',
      instructions: 'Configurar novos agentes de IA especializados',
      status: TaskStatus.PENDING,
      projectId: projectMap.agents?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Otimizar agentes existentes',
      description:
        'Melhorar performance e funcionalidades dos agentes de IA já implementados',
      instructions: 'Otimizar agentes de IA existentes',
      status: TaskStatus.PENDING,
      projectId: projectMap.agents?.id,
      workspaceId: targetWorkspace.id,
    },
  ];

  // 5. Tasks Gerais
  const generalTasks = [
    {
      name: 'Reunião semanal da equipe',
      description:
        'Reunião de alinhamento semanal para discutir progresso, desafios e próximos passos',
      instructions: 'Realizar reunião semanal de alinhamento da equipe',
      status: TaskStatus.PENDING,
      projectId: projectMap.tasks?.id,
      workspaceId: targetWorkspace.id,
    },
    {
      name: 'Análise de métricas e KPIs',
      description:
        'Revisar métricas de performance, analisar resultados e identificar oportunidades de melhoria',
      instructions: 'Analisar métricas e KPIs de performance',
      status: TaskStatus.PENDING,
      projectId: projectMap.tasks?.id,
      workspaceId: targetWorkspace.id,
    },
  ];

  // Combinar todas as tasks
  const allTasks = [
    ...marketingTasks,
    ...salesTasks,
    ...followUpWhatsAppTasks,
    ...supportTasks,
    ...developmentTasks,
    ...generalTasks,
  ];

  // Criar as tasks
  const createdTasks: any[] = [];
  for (const taskData of allTasks) {
    if (!taskData.projectId) {
      console.log(
        `⚠️ Pulando task "${taskData.name}" - projeto não encontrado`,
      );
      continue;
    }

    try {
      const task = await prisma.task.create({
        data: {
          name: taskData.name,
          description: taskData.description,
          instructions: taskData.instructions,
          status: taskData.status,
          projectId: taskData.projectId,
          workspaceId: taskData.workspaceId,
        },
      });

      createdTasks.push(task);
      console.log(`✅ Task criada: ${task.name}`);
    } catch (error) {
      console.log(`❌ Erro ao criar task "${taskData.name}":`, error);
    }
  }

  console.log(`\n🎉 Seed de tasks concluído!`);
  console.log(`📊 Total de tasks criadas: ${createdTasks.length}`);
  console.log(`🏢 Workspace: ${targetWorkspace.name}`);
  console.log(`👥 Perfis disponíveis: ${availableProfiles.length}\n`);

  return createdTasks;
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
