import { Prisma, PrismaClient } from '@prisma/client';
import Stripe from 'stripe';

const prisma = new PrismaClient();

// Verifica se as variáveis do Stripe estão configuradas
const hasStripeConfig = process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET;

let stripe: Stripe | null = null;

if (hasStripeConfig) {
  try {
    const { StripeClient } = require('../../../src/stripe');
    stripe = new StripeClient().getClient();
  } catch (error) {
    console.log('⚠️  Stripe não configurado, continuando sem integração...');
  }
} else {
  console.log('⚠️  Variáveis do Stripe não configuradas, continuando sem integração...');
}

const defaultProductProps = {
  active: true,
  images: [],
  marketingFeatures: [],
  limits: {},
  metadata: {},
};

const defaultPriceProps = {
  active: true,
  currency: 'USD',
  billingScheme: 'PER_UNIT' as const,
  type: 'RECURRING' as const,
  taxBehavior: 'UNSPECIFIED' as const,
  transferLookupKey: false,
  metadata: {},
};

// Configuração dos produtos baseado nas funcionalidades do sistema
export const PRODUCTS_SEED: Prisma.ProductCreateInput[] = [
  {
    id: 'prod-free-001',
    name: 'Free',
    slug: 'free',
    description: 'Plano gratuito com funcionalidades básicas para começar',
    stripeProductId: null,
    ...defaultProductProps,
    limits: {
      modelsWithOwnKeys: 2,
      modelsWithCredits: 0,
      creditPackages: 0,
      monthlyCredits: 2000, // 2.000 créditos
      agents: 3,
      squads: 1,
      agentsPerSquad: 3,
      whatsappWeb: 1,
      whatsappAPI: 0,
      flows: 1,
      flowSteps: 10,
      boards: 1,
      contacts: 100,
      monthlyConversations: 50,
      webchat: 1,
      credentials: 1, // 1 Integração com WhatsApp
      storage: 1, // 1GB de armazenamento
      webchatBranding: false,
      customDomain: false,
      support: 'community',
      apiAccess: false,
    },
    metadata: {
      popular: false,
      recommended: false,
      tier: 'free',
    },
    prices: {
      create: [
        {
          id: 'price-free-monthly-001',
          stripePriceId: null,
          unitAmount: 0,
          unitAmountDecimal: '0',
          lookupKey: 'free_monthly',
          nickname: 'Free Monthly',
          ...defaultPriceProps,
          recurring: {
            interval: 'month',
            interval_count: 1,
            trial_period_days: 0,
            usage_type: 'licensed',
          },
          metadata: {
            features: [
              '2.000 créditos',
              'Acesso básico a todas as Funcionalidades',
              '1 Squad e até 3 agentes',
              '1 Integração com WhatsApp',
            ],
          },
        },
        {
          id: 'price-free-annual-001',
          stripePriceId: null,
          unitAmount: 0,
          unitAmountDecimal: '0',
          lookupKey: 'free_annual',
          nickname: 'Free Annual',
          ...defaultPriceProps,
          recurring: {
            interval: 'year',
            interval_count: 1,
            trial_period_days: 0,
            usage_type: 'licensed',
          },
          metadata: {
            features: [
              '2.000 créditos',
              'Acesso básico a todas as Funcionalidades',
              '1 Squad e até 3 agentes',
              '1 Integração com WhatsApp',
            ],
          },
        },
      ],
    },
  },
  {
    id: 'prod-plus-001',
    name: 'Plus',
    slug: 'plus',
    description:
      'Plano intermediário com recursos avançados e créditos inclusos',
    stripeProductId: null,
    ...defaultProductProps,
    limits: {
      modelsWithOwnKeys: -1,
      modelsWithCredits: 10,
      creditPackages: 1,
      monthlyCredits: 5000, // 5.000 créditos por mês
      agents: 7,
      squads: 2,
      agentsPerSquad: 7,
      whatsappWeb: 3,
      whatsappAPI: 1,
      flows: 10,
      flowSteps: 50,
      boards: -1,
      contacts: 5000,
      monthlyConversations: 1000,
      webchat: 3,
      credentials: 10,
      storage: 10, // 10GB de armazenamento
      webchatBranding: true,
      customDomain: false,
      support: 'email',
      apiAccess: true,
      mcpServers: 1, // 1 MCP Server
    },
    metadata: {
      popular: true,
      recommended: true,
      tier: 'plus',
    },
    prices: {
      create: [
        {
          id: 'price-plus-monthly-001',
          stripePriceId: null,
          unitAmount: 1000, // $10.00 em centavos
          unitAmountDecimal: '1000',
          lookupKey: 'plus_monthly',
          nickname: 'Plus Monthly',
          ...defaultPriceProps,
          recurring: {
            interval: 'month',
            interval_count: 1,
            trial_period_days: 14,
            usage_type: 'licensed',
          },
          metadata: {
            features: [
              '2 Squads e 7 Agentes Ilimitados',
              'Principais Models do Mercado',
              '5.000 credito por mês',
              '1 MCP Server',
            ],
          },
        },
        {
          id: 'price-plus-annual-001',
          stripePriceId: null,
          unitAmount: 10000, // $100.00 em centavos
          unitAmountDecimal: '10000',
          lookupKey: 'plus_annual',
          nickname: 'Plus Annual',
          ...defaultPriceProps,
          recurring: {
            interval: 'year',
            interval_count: 1,
            trial_period_days: 14,
            usage_type: 'licensed',
          },
          metadata: {
            discountPercentage: 17, // Aproximadamente 17% de desconto
            originalMonthlyPrice: 10,
            features: [
              '2 Squads e 7 Agentes Ilimitados',
              'Principais Models do Mercado',
              '5.000 credito por mês',
              '1 MCP Server',
            ],
          },
        },
      ],
    },
  },
  {
    id: 'prod-plus-plus-001',
    name: 'Plus+',
    slug: 'plus-plus',
    description:
      'Plano avançado com recursos premium e mais créditos inclusos',
    stripeProductId: null,
    ...defaultProductProps,
    limits: {
      modelsWithOwnKeys: -1,
      modelsWithCredits: -1,
      creditPackages: 5,
      monthlyCredits: 15000, // 15.000 créditos por mês
      agents: 15,
      squads: 4,
      agentsPerSquad: 15,
      whatsappWeb: 5,
      whatsappAPI: 3,
      flows: -1,
      flowSteps: -1,
      boards: -1,
      contacts: 15000,
      monthlyConversations: 5000,
      webchat: 5,
      credentials: 20,
      storage: 25, // 25GB de armazenamento
      webchatBranding: true,
      customDomain: true,
      support: 'priority',
      apiAccess: true,
      mcpServers: 2, // 2 MCP Servers
      analytics: 'basic',
    },
    metadata: {
      popular: false,
      recommended: false,
      tier: 'plus-plus',
    },
    prices: {
      create: [
        {
          id: 'price-plus-plus-monthly-001',
          stripePriceId: null,
          unitAmount: 6000, // $60.00 em centavos
          unitAmountDecimal: '6000',
          lookupKey: 'plus_plus_monthly',
          nickname: 'Plus+ Monthly',
          ...defaultPriceProps,
          recurring: {
            interval: 'month',
            interval_count: 1,
            trial_period_days: 14,
            usage_type: 'licensed',
          },
          metadata: {
            features: [
              '4 Squads e 15 Agentes Ilimitados',
              'Principais Models do Mercado',
              '15.000 credito por mês',
              '2 MCP Server',
            ],
          },
        },
        {
          id: 'price-plus-plus-annual-001',
          stripePriceId: null,
          unitAmount: 60000, // $600.00 em centavos
          unitAmountDecimal: '60000',
          lookupKey: 'plus_plus_annual',
          nickname: 'Plus+ Annual',
          ...defaultPriceProps,
          recurring: {
            interval: 'year',
            interval_count: 1,
            trial_period_days: 14,
            usage_type: 'licensed',
          },
          metadata: {
            discountPercentage: 17, // Aproximadamente 17% de desconto
            originalMonthlyPrice: 60,
            features: [
              '4 Squads e 15 Agentes Ilimitados',
              'Principais Models do Mercado',
              '15.000 credito por mês',
              '2 MCP Server',
            ],
          },
        },
      ],
    },
  },
  {
    id: 'prod-pro-001',
    name: 'Pro',
    slug: 'pro',
    description:
      'Plano empresarial com recursos avançados, suporte dedicado e recursos de marca branca',
    stripeProductId: null,
    ...defaultProductProps,
    limits: {
      modelsWithOwnKeys: -1, // Ilimitado
      modelsWithCredits: -1, // Ilimitado
      creditPackages: 10,
      monthlyCredits: 50000, // 50.000 créditos por mês
      agents: -1, // Ilimitado
      squads: -1, // Ilimitado
      agentsPerSquad: -1, // Ilimitado
      whatsappWeb: -1, // Ilimitado
      whatsappAPI: 10,
      flows: -1, // Ilimitado
      flowSteps: -1, // Ilimitado
      boards: -1, // Ilimitado
      contacts: 100000,
      monthlyConversations: 50000,
      webchat: -1, // Ilimitado
      credentials: -1, // Ilimitado
      storage: 100, // 100GB de armazenamento
      webchatBranding: true,
      customDomain: true,
      support: 'priority',
      apiAccess: true,
      analytics: 'advanced',
      teamMembers: 20,
      customCredentials: 10,
      advancedAutomation: true,
      whiteLabel: true,
      dedicatedSupport: true,
      sLA: '99.9%',
      backupRetention: 90,
      mcpServers: 5, // 5 MCPs
    },
    metadata: {
      popular: false,
      recommended: false,
      tier: 'pro',
    },
    prices: {
      create: [
        {
          id: 'price-pro-monthly-001',
          stripePriceId: null,
          unitAmount: 20000, // $200.00 em centavos
          unitAmountDecimal: '20000',
          lookupKey: 'pro_monthly',
          nickname: 'Pro Monthly',
          ...defaultPriceProps,
          recurring: {
            interval: 'month',
            interval_count: 1,
            trial_period_days: 14,
            usage_type: 'licensed',
          },
          metadata: {
            features: [
              'Squads e Agentes Ilimitados',
              '5 MCPs',
              '50.000 credito por mês',
              'Suporte Prioritário',
            ],
          },
        },
        {
          id: 'price-pro-annual-001',
          stripePriceId: null,
          unitAmount: 200000, // $2000.00 em centavos
          unitAmountDecimal: '200000',
          lookupKey: 'pro_annual',
          nickname: 'Pro Annual',
          ...defaultPriceProps,
          recurring: {
            interval: 'year',
            interval_count: 1,
            trial_period_days: 14,
            usage_type: 'licensed',
          },
          metadata: {
            discountPercentage: 17, // Aproximadamente 17% de desconto
            originalMonthlyPrice: 200,
            features: [
              'Squads e Agentes Ilimitados',
              '5 MCPs',
              '50.000 credito por mês',
              'Suporte Prioritário',
            ],
          },
        },
      ],
    },
  },
];

// Exportar para compatibilidade com scripts existentes
export const ALL_PRODUCTS_AND_PRICES_SEED = {
  products: PRODUCTS_SEED,
};

// Função de sincronização com Stripe integrada
async function syncWithStripe() {
  if (!stripe) {
    console.log('⚠️  Stripe não configurado, pulando sincronização...');
    return;
  }

  console.log('🔄 Sincronizando produtos e preços com Stripe...');

  try {
    // Buscar produtos locais
    const localProducts = await prisma.product.findMany({
      include: { prices: true },
    });

    for (const localProduct of localProducts) {
      console.log(`📦 Processando: ${localProduct.name}`);

      // 1. Verificar/criar produto no Stripe
      let stripeProduct: Stripe.Product;

      try {
        if (!localProduct.stripeProductId) {
          // Buscar produto existente por nome
          const existingProducts = await stripe.products.list({ limit: 100 });
          const found = existingProducts.data.find(p =>
            p.name.toLowerCase() === localProduct.name.toLowerCase()
          );

          if (found) {
            stripeProduct = found;
            // Ativar se inativo
            if (!found.active) {
              stripeProduct = await stripe.products.update(found.id, { active: true });
              console.log(`   🔄 Produto ativado: ${found.id}`);
            }
          } else {
            // Criar novo produto com metadados importantes para o Customer Portal
            stripeProduct = await stripe.products.create({
              name: localProduct.name,
              description: localProduct.description || `Plano ${localProduct.name}`,
              active: true,
              metadata: {
                source: 'supersquad-seed',
                slug: localProduct.slug,
                tier: (localProduct.metadata as any)?.tier || localProduct.slug,
              },
            });
            console.log(`   🆕 Produto criado: ${stripeProduct.id}`);
          }
        } else {
          // Verificar se produto existe
          stripeProduct = await stripe.products.retrieve(localProduct.stripeProductId!);
          if (!stripeProduct.active) {
            stripeProduct = await stripe.products.update(stripeProduct.id, { active: true });
            console.log(`   🔄 Produto ativado: ${stripeProduct.id}`);
          }
        }

        // Atualizar produto local com ID real
        await prisma.product.update({
          where: { id: localProduct.id },
          data: { stripeProductId: stripeProduct.id },
        });

        // 2. Verificar/criar preços
        for (const localPrice of localProduct.prices) {
          if (!localPrice.stripePriceId) {
            // Buscar preços existentes
            const existingPrices = await stripe.prices.list({
              product: stripeProduct.id,
              limit: 100,
            });

            // Desativar preços antigos em BRL (limpeza)
            const brlPrices = existingPrices.data.filter(p =>
              p.currency === 'brl' && p.active
            );

            for (const brlPrice of brlPrices) {
              try {
                await stripe.prices.update(brlPrice.id, { active: false });
                console.log(`     ❌ Preço BRL desativado: ${brlPrice.id}`);
              } catch (error) {
                console.log(`     ⚠️ Erro ao desativar preço BRL: ${brlPrice.id}`);
              }
            }

            const recurring = localPrice.recurring as any;
            const found = existingPrices.data.find(p =>
              p.unit_amount === localPrice.unitAmount &&
              p.recurring?.interval === recurring?.interval &&
              p.currency.toLowerCase() === localPrice.currency.toLowerCase() &&
              p.active === true
            );

            let stripePriceId: string;

            if (found) {
              stripePriceId = found.id;
              console.log(`     ✅ Preço encontrado: ${found.id}`);
            } else {
              // Criar novo preço com configurações otimizadas para Customer Portal
              const newPrice = await stripe.prices.create({
                product: stripeProduct.id,
                unit_amount: localPrice.unitAmount,
                currency: localPrice.currency.toLowerCase(),
                nickname: localPrice.nickname || undefined,
                active: true,
                recurring: recurring ? {
                  interval: recurring.interval,
                  interval_count: recurring.interval_count || 1,
                } : undefined,
                metadata: {
                  source: 'supersquad-seed',
                  tier: (localProduct.metadata as any)?.tier || localProduct.slug,
                  interval: recurring?.interval || 'one_time',
                },
              });
              stripePriceId = newPrice.id;
              console.log(`     🆕 Preço criado: ${newPrice.id} (${localPrice.currency.toLowerCase()})`);
            }

            // Atualizar preço local
            if (localPrice.stripePriceId !== stripePriceId) {
              try {
                await prisma.price.update({
                  where: { id: localPrice.id },
                  data: { stripePriceId },
                });
              } catch (error) {
                if (error.code === 'P2002') {
                  console.log(`     ⚠️ Preço já atualizado: ${stripePriceId}`);
                } else {
                  throw error;
                }
              }
            }
          } else {
            console.log(`     ✅ Preço já sincronizado: ${localPrice.stripePriceId}`);
          }
        }

        console.log(`   ✅ ${localProduct.name} sincronizado`);
      } catch (error) {
        console.error(`   ❌ Erro ao processar ${localProduct.name}:`, error.message);
      }
    }

    console.log('🎉 Sincronização com Stripe concluída!');
  } catch (error) {
    console.error('❌ Erro na sincronização:', error);
    throw error;
  }
}

// Função para executar o seed
export const seedPlans = async () => {
  console.log('🌱 Iniciando seed de produtos e preços...');

  try {
    // Criar todos os produtos e preços
    for (const productData of PRODUCTS_SEED) {
      console.log(`📦 Criando produto: ${productData.name}`);

      const product = await prisma.product.upsert({
        where: { slug: productData.slug },
        update: {
          name: productData.name,
          description: productData.description,
          stripeProductId: productData.stripeProductId,
          active: productData.active,
          images: productData.images,
          marketingFeatures: productData.marketingFeatures,
          limits: productData.limits,
          metadata: productData.metadata,
        },
        create: productData,
      });

      console.log(`✅ Produto ${product.name} criado/atualizado com sucesso!`);

      // Log dos preços criados
      if (
        productData.prices?.create &&
        Array.isArray(productData.prices.create)
      ) {
        for (const priceData of productData.prices.create) {
          console.log(
            `💰 Preço: ${priceData.nickname} - $${(priceData.unitAmount / 100).toFixed(2)}`,
          );
        }
      }
    }

    console.log('🎉 Seed de produtos e preços concluído com sucesso!');

    // Sincronizar com Stripe para obter IDs reais
    console.log('\n🔄 Iniciando sincronização com Stripe...');

    try {
      await syncWithStripe();
      console.log('✅ Sincronização com Stripe concluída!');
    } catch (error) {
      console.error('⚠️ Erro na sincronização com Stripe:', error);
      console.log('💡 Os produtos foram criados localmente, mas podem ter IDs mock');
    }

    // Listar produtos criados
    const products = await prisma.product.findMany({
      include: {
        prices: true,
      },
    });

    console.log('\n📋 Resumo dos produtos criados:');
    products.forEach((product) => {
      console.log(
        `  • ${product.name} (${product.slug}) - ${product.prices.length} preços`,
      );
      console.log(`    Stripe Product ID: ${product.stripeProductId || 'N/A'}`);

      product.prices.forEach((price) => {
        console.log(`    💰 ${price.nickname}: ${price.stripePriceId || 'N/A'}`);
      });
    });
  } catch (error) {
    console.error('❌ Erro durante o seed:', error);
    throw error;
  }
};

// Função para compatibilidade com scripts existentes
async function main() {
  await seedPlans();
}

// Executar o seed se o arquivo for executado diretamente
if (require.main === module) {
  main()
    .catch((e) => {
      console.error('💥 Erro fatal no seed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
