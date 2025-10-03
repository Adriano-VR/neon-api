import { MarketplaceStatus, PricingType, PrismaClient } from '@prisma/client';

export async function seedMarketplaceSquads(prisma: PrismaClient) {
  console.log('🛒 [Marketplace Squads Seed] Iniciando seed de squads no marketplace...\n');

  // Buscar workspaces existentes
  const workspaces = await prisma.workspace.findMany({
    take: 3,
  });

  if (workspaces.length === 0) {
    console.log('⚠️ [Marketplace Squads Seed] Nenhum workspace encontrado. Pulando seed de squads.');
    return;
  }

  // Buscar modelos existentes
  const models = await prisma.model.findMany({
    where: {
      isActive: true,
      status: 'published',
    },
    take: 10,
  });

  // Criar squads com diferentes tipos de pricing
  const marketplaceSquads = [
    // SQUADS DE MARKETING
    {
      name: 'Squad de Marketing Digital Premium',
      description: 'Time especializado em estratégias de marketing digital e automação de campanhas',
      workspaceId: workspaces[0]?.id,
      mode: 'coordinate',
      modelId: models[0]?.id,
      instructions: 'Você é um time de marketing digital especializado em criar estratégias eficazes. Trabalhem juntos para desenvolver campanhas inovadoras.',
      expectedOutput: 'Estratégia completa de marketing digital com métricas e KPIs',
      successCriteria: 'Campanha com ROI positivo e engajamento acima da média do mercado',
      pricingType: PricingType.SUBSCRIPTION,
      price: 4999, // $49.99
      interval: 'monthly',
      trialDays: 14,
      features: ['advanced_analytics', 'custom_workflows', 'priority_support', 'team_collaboration'],
      category: 'marketing',
      featured: true,
    },
    {
      name: 'Squad de Marketing de Conteúdo',
      description: 'Time focado em criação de conteúdo estratégico e SEO',
      workspaceId: workspaces[0]?.id,
      mode: 'collaborate',
      modelId: models[1]?.id,
      instructions: 'Você é um time de criação de conteúdo. Colaborem para produzir conteúdo de alta qualidade e otimizado para SEO.',
      expectedOutput: 'Plano de conteúdo mensal com calendário editorial',
      successCriteria: 'Aumento de 40% no tráfego orgânico e engajamento',
      pricingType: PricingType.SUBSCRIPTION,
      price: 2999, // $29.99
      interval: 'monthly',
      trialDays: 7,
      features: ['content_calendar', 'seo_optimization', 'social_media_tools', 'analytics'],
      category: 'marketing',
      featured: false,
    },

    // SQUADS DE DESENVOLVIMENTO
    {
      name: 'Squad de Desenvolvimento Enterprise',
      description: 'Time de desenvolvedores focado em criar soluções tecnológicas inovadoras',
      workspaceId: workspaces[0]?.id,
      mode: 'collaborate',
      modelId: models[1]?.id,
      instructions: 'Você é um time de desenvolvimento ágil. Colaborem para criar soluções tecnológicas robustas e escaláveis.',
      expectedOutput: 'Solução tecnológica completa com documentação e testes',
      successCriteria: 'Código limpo, bem documentado e com cobertura de testes acima de 80%',
      pricingType: PricingType.ONE_TIME,
      price: 19999, // $199.99
      features: ['code_review', 'testing_framework', 'documentation_tools', 'lifetime_access'],
      category: 'development',
      featured: false,
    },
    {
      name: 'Squad de Desenvolvimento Web',
      description: 'Time especializado em desenvolvimento frontend e backend',
      workspaceId: workspaces[1]?.id,
      mode: 'coordinate',
      modelId: models[2]?.id,
      instructions: 'Você é um time de desenvolvimento web full-stack. Coordenem o desenvolvimento de aplicações web modernas.',
      expectedOutput: 'Aplicação web completa com frontend e backend',
      successCriteria: 'Aplicação responsiva, performática e com boa UX',
      pricingType: PricingType.SUBSCRIPTION,
      price: 7999, // $79.99
      interval: 'monthly',
      trialDays: 10,
      features: ['full_stack_development', 'responsive_design', 'performance_optimization', 'deployment'],
      category: 'development',
      featured: true,
    },

    // SQUADS DE VENDAS
    {
      name: 'Squad de Vendas Profissional',
      description: 'Time de vendas focado em aumentar receita e fechar negócios',
      workspaceId: workspaces[1]?.id,
      mode: 'route',
      modelId: models[2]?.id,
      instructions: 'Você é um time de vendas especializado em técnicas avançadas de negociação e fechamento.',
      expectedOutput: 'Estratégia de vendas com project otimizado e métricas de conversão',
      successCriteria: 'Aumento de 30% na taxa de conversão e redução de 20% no ciclo de vendas',
      pricingType: PricingType.USAGE_BASED,
      price: 200, // $2.00 per session
      usageLimit: 500,
      overagePrice: 150, // $1.50 per additional session
      features: ['sales_automation', 'crm_credential', 'analytics_dashboard', 'training_materials'],
      category: 'sales',
      featured: true,
    },
    {
      name: 'Squad de Vendas B2B',
      description: 'Time especializado em vendas business-to-business',
      workspaceId: workspaces[0]?.id,
      mode: 'coordinate',
      modelId: models[3]?.id,
      instructions: 'Você é um time de vendas B2B. Coordenem estratégias para fechar negócios corporativos.',
      expectedOutput: 'Project de vendas B2B com estratégias de abordagem',
      successCriteria: 'Fechamento de pelo menos 3 contratos enterprise por mês',
      pricingType: PricingType.ONE_TIME,
      price: 14999, // $149.99
      features: ['b2b_strategies', 'enterprise_sales', 'contract_negotiation', 'account_management'],
      category: 'sales',
      featured: false,
    },

    // SQUADS DE ANÁLISE DE DADOS
    {
      name: 'Squad de Análise de Dados',
      description: 'Time de analistas de dados e business intelligence',
      workspaceId: workspaces[1]?.id,
      mode: 'collaborate',
      modelId: models[4]?.id,
      instructions: 'Você é um time de análise de dados. Colaborem para extrair insights valiosos dos dados.',
      expectedOutput: 'Relatórios de análise com insights acionáveis',
      successCriteria: 'Identificação de pelo menos 5 oportunidades de melhoria baseadas em dados',
      pricingType: PricingType.SUBSCRIPTION,
      price: 3999, // $39.99
      interval: 'monthly',
      trialDays: 7,
      features: ['data_visualization', 'predictive_analytics', 'custom_reports', 'data_warehouse'],
      category: 'analytics',
      featured: true,
    },

    // SQUADS DE ATENDIMENTO AO CLIENTE
    {
      name: 'Squad de Suporte ao Cliente',
      description: 'Time de atendimento ao cliente e resolução de problemas',
      workspaceId: workspaces[0]?.id,
      mode: 'route',
      modelId: models[5]?.id,
      instructions: 'Você é um time de suporte ao cliente. Roteiem e resolvam problemas de forma eficiente.',
      expectedOutput: 'Sistema de atendimento otimizado com alta satisfação do cliente',
      successCriteria: 'NPS acima de 8.0 e tempo de resolução abaixo de 2 horas',
      pricingType: PricingType.USAGE_BASED,
      price: 100, // $1.00 per ticket
      usageLimit: 1000,
      overagePrice: 75, // $0.75 per additional ticket
      features: ['ticket_system', 'knowledge_base', 'customer_satisfaction', 'escalation_process'],
      category: 'support',
      featured: false,
    },

    // SQUADS DE RECURSOS HUMANOS
    {
      name: 'Squad de Recursos Humanos',
      description: 'Time de RH focado em recrutamento e gestão de pessoas',
      workspaceId: workspaces[1]?.id,
      mode: 'coordinate',
      modelId: models[6]?.id,
      instructions: 'Você é um time de recursos humanos. Coordenem processos de recrutamento e gestão de pessoas.',
      expectedOutput: 'Processo de recrutamento otimizado com candidatos qualificados',
      successCriteria: 'Redução de 50% no tempo de contratação e aumento na qualidade dos candidatos',
      pricingType: PricingType.SUBSCRIPTION,
      price: 5999, // $59.99
      interval: 'monthly',
      trialDays: 14,
      features: ['recruitment_automation', 'candidate_assessment', 'employee_onboarding', 'performance_management'],
      category: 'hr',
      featured: true,
    },

    // SQUADS DE FINANÇAS
    {
      name: 'Squad de Finanças Corporativas',
      description: 'Time de especialistas em finanças e contabilidade',
      workspaceId: workspaces[0]?.id,
      mode: 'collaborate',
      modelId: models[7]?.id,
      instructions: 'Você é um time de finanças corporativas. Colaborem para otimizar processos financeiros.',
      expectedOutput: 'Relatórios financeiros e estratégias de otimização',
      successCriteria: 'Redução de 20% nos custos operacionais e melhoria no fluxo de caixa',
      pricingType: PricingType.ONE_TIME,
      price: 9999, // $99.99
      features: ['financial_analysis', 'cost_optimization', 'cash_flow_management', 'compliance'],
      category: 'finance',
      featured: false,
    },

    // SQUADS DE OPERAÇÕES
    {
      name: 'Squad de Operações e Logística',
      description: 'Time focado em otimização de processos e logística',
      workspaceId: workspaces[1]?.id,
      mode: 'route',
      modelId: models[8]?.id,
      instructions: 'Você é um time de operações. Roteiem e otimizem processos logísticos.',
      expectedOutput: 'Processos operacionais otimizados com redução de custos',
      successCriteria: 'Redução de 25% nos custos logísticos e melhoria na eficiência',
      pricingType: PricingType.USAGE_BASED,
      price: 300, // $3.00 per process
      usageLimit: 300,
      overagePrice: 200, // $2.00 per additional process
      features: ['process_optimization', 'logistics_management', 'cost_analysis', 'automation'],
      category: 'operations',
      featured: true,
    }
  ];

  let createdCount = 0;
  let errorCount = 0;

  for (const squadData of marketplaceSquads) {
    try {
      console.log(`🔄 Processando squad: ${squadData.name}`);

      const squad = await prisma.squad.upsert({
        where: {
          id: `squad-${squadData.name.toLowerCase().replace(/\s+/g, '-')}`
        },
        update: {},
        create: {
          id: `squad-${squadData.name.toLowerCase().replace(/\s+/g, '-')}`,
          name: squadData.name,
          description: squadData.description,
          workspaceId: squadData.workspaceId,
          mode: squadData.mode,
          modelId: squadData.modelId,
          instructions: squadData.instructions,
          expectedOutput: squadData.expectedOutput,
          successCriteria: squadData.successCriteria,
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
            category: squadData.category,
            tags: [squadData.category, 'premium', 'enterprise'],
            priority: 'high',
          },

          // Marketplace fields
          is_template: true,
          is_published: true,
          marketplaceStatus: MarketplaceStatus.PUBLISHED,
          featured: squadData.featured,
          rating: 4.5 + Math.random() * 0.5, // Rating entre 4.5 e 5.0
          total_ratings: Math.floor(Math.random() * 50) + 10,
          downloads: Math.floor(Math.random() * 200) + 50,
          views: Math.floor(Math.random() * 1000) + 200,
          category: squadData.category,
          thumbnail: null,
          demo_url: null,
          documentation: null,
          createdById: null,
        },
      });

      // Criar pricing específico
      await prisma.squadPricing.upsert({
        where: { squadId: squad.id },
        update: {},
        create: {
          squadId: squad.id,
          pricingType: squadData.pricingType,
          price: squadData.price,
          currency: 'USD',
          interval: squadData.interval || null,
          trialDays: squadData.trialDays || 0,
          usageLimit: squadData.usageLimit || null,
          overagePrice: squadData.overagePrice || null,
          features: squadData.features,
        },
      });

      console.log(`✅ Squad criado: ${squad.name} (${squadData.pricingType})`);
      createdCount++;

    } catch (error) {
      console.error(`❌ Erro ao processar ${squadData.name}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Resumo do seed de squads:');
  console.log(`✅ Squads criados: ${createdCount}`);
  console.log(`❌ Erros: ${errorCount}`);
  console.log(`📁 Total processado: ${marketplaceSquads.length}`);
}
