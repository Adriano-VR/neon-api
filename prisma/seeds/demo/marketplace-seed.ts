import { MarketplaceStatus, PricingType, PrismaClient } from '@prisma/client';

export async function seedMarketplace(prisma: PrismaClient) {
  console.log('🛒 [Marketplace Seed] Iniciando seed de exemplos de marketplace...\n');

  // Criar alguns agents com diferentes tipos de pricing
  const marketplaceAgents = [
    {
      name: 'Assistente Premium de Marketing',
      slug: 'assistente-premium-marketing',
      description: 'Assistente avançado para estratégias de marketing digital',
      instructions: 'Você é um especialista em marketing digital com foco em ROI e conversões.',
      pricingType: PricingType.SUBSCRIPTION,
      price: 2999, // $29.99
      interval: 'monthly',
      trialDays: 7,
      features: ['advanced_analytics', 'custom_prompts', 'priority_support'],
      category: 'marketing',
      tags: ['marketing', 'premium', 'analytics'],
      featured: true,
    },
    {
      name: 'Agente de Vendas Enterprise',
      slug: 'agente-vendas-enterprise',
      description: 'Solução completa para vendas B2B e B2C',
      instructions: 'Você é um especialista em vendas com técnicas avançadas de negociação.',
      pricingType: PricingType.ONE_TIME,
      price: 9999, // $99.99
      features: ['sales_templates', 'crm_credential', 'lifetime_access'],
      category: 'sales',
      tags: ['sales', 'enterprise', 'one-time'],
      featured: false,
    },
    {
      name: 'Analista de Dados Profissional',
      slug: 'analista-dados-profissional',
      description: 'Análise avançada de dados e insights',
      instructions: 'Você é um analista de dados especializado em business intelligence.',
      pricingType: PricingType.USAGE_BASED,
      price: 100, // $1.00 per request
      usageLimit: 1000,
      overagePrice: 50, // $0.50 per additional request
      features: ['data_visualization', 'export_reports', 'api_access'],
      category: 'analytics',
      tags: ['analytics', 'data', 'usage-based'],
      featured: true,
    }
  ];

  let createdCount = 0;
  let errorCount = 0;

  for (const agentData of marketplaceAgents) {
    try {
      console.log(`🔄 Processando agent: ${agentData.name}`);

      const agent = await prisma.agent.upsert({
        where: { slug: agentData.slug },
        update: {},
        create: {
          name: agentData.name,
          slug: agentData.slug,
          // model: 'gpt-3.5-turbo', // Removido - agora usa relação com Model
          // provider: 'openai', // Removido - agora usa relação com Model
          // api_key: 'sk-example-key', // Removido - agora usa relação com ApiKey
          instructions: agentData.instructions,
          description: agentData.description,
          is_template: true,
          status: 'completed',
          workspaceId: null,

          // Marketplace fields
          is_published: true,
          marketplaceStatus: MarketplaceStatus.PUBLISHED,
          featured: agentData.featured,
          rating: 4.5,
          total_ratings: Math.floor(Math.random() * 50) + 10,
          downloads: Math.floor(Math.random() * 200) + 50,
          views: Math.floor(Math.random() * 1000) + 200,
          category: agentData.category,
          thumbnail: null,
          demo_url: null,
          documentation: null,
          createdById: null,
        },
      });

      // Criar pricing específico
      await prisma.agentPricing.upsert({
        where: { agentId: agent.id },
        update: {},
        create: {
          agentId: agent.id,
          pricingType: agentData.pricingType,
          price: agentData.price,
          currency: 'USD',
          interval: agentData.interval || null,
          trialDays: agentData.trialDays || 0,
          usageLimit: agentData.usageLimit || null,
          overagePrice: agentData.overagePrice || null,
          features: agentData.features,
        },
      });

      console.log(`✅ Agent criado: ${agent.name} (${agentData.pricingType})`);
      createdCount++;

    } catch (error) {
      console.error(`❌ Erro ao processar ${agentData.name}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Resumo do seed:');
  console.log(`✅ Agents criados: ${createdCount}`);
  console.log(`❌ Erros: ${errorCount}`);
  console.log(`📁 Total processado: ${marketplaceAgents.length}`);
}


