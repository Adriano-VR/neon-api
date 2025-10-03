#!/usr/bin/env ts-node

import { Agent, Prisma, PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';
import { StripeClient } from '../src/stripe';
import { PROVIDERS_CONSTANTS_SEED } from './seeds/basic/providers-and-models';
import { seedMcpServers } from './seeds/basic/mcp-servers';
import { PRODUCTS_SEED } from './seeds/basic/plans';
import { seedSalesFlow } from './seeds/basic/sales-flow';
import { seedSubscriptions } from './seeds/basic/subscriptions';

const stripe = new StripeClient().getClient();

// Função de sincronização com Stripe
const syncWithStripe = async (prisma: PrismaClient) => {
  console.log('🔄 Sincronizando produtos e preços com Stripe...');

  try {
    const localProducts = await prisma.product.findMany({
      include: { prices: true },
    });

    for (const localProduct of localProducts) {
      console.log(`📦 Processando: ${localProduct.name}`);

      let stripeProduct: Stripe.Product;

      try {
        if (
          !localProduct.stripeProductId ||
          localProduct.stripeProductId.startsWith('prod_St') ||
          localProduct.stripeProductId.includes('prod-')
        ) {
          const existingProducts = await stripe.products.list({ limit: 100 });
          const found = existingProducts.data.find(
            (p) => p.name.toLowerCase() === localProduct.name.toLowerCase(),
          );

          if (found) {
            stripeProduct = found;
            if (!found.active) {
              stripeProduct = await stripe.products.update(found.id, {
                active: true,
              });
              console.log(`   🔄 Produto ativado: ${found.id}`);
            }
          } else {
            stripeProduct = await stripe.products.create({
              name: localProduct.name,
              description:
                localProduct.description || `Plano ${localProduct.name}`,
              active: true,
              metadata: { source: 'supersquad-seed' },
            });
            console.log(`   🆕 Produto criado: ${stripeProduct.id}`);
          }
        } else {
          stripeProduct = await stripe.products.retrieve(
            localProduct.stripeProductId,
          );
          if (!stripeProduct.active) {
            stripeProduct = await stripe.products.update(stripeProduct.id, {
              active: true,
            });
            console.log(`   🔄 Produto ativado: ${stripeProduct.id}`);
          }
        }

        await prisma.product.update({
          where: { id: localProduct.id },
          data: { stripeProductId: stripeProduct.id },
        });

        for (const localPrice of localProduct.prices) {
          if (
            !localPrice.stripePriceId ||
            localPrice.stripePriceId.startsWith('price_')
          ) {
            const existingPrices = await stripe.prices.list({
              product: stripeProduct.id,
              limit: 100,
            });

            const recurring = localPrice.recurring as any;
            const found = existingPrices.data.find(
              (p) =>
                p.unit_amount === localPrice.unitAmount &&
                p.recurring?.interval === recurring?.interval,
            );

            let stripePriceId: string;

            if (found) {
              stripePriceId = found.id;
              console.log(`     ✅ Preço encontrado: ${found.id}`);
            } else {
              const newPrice = await stripe.prices.create({
                product: stripeProduct.id,
                unit_amount: localPrice.unitAmount,
                currency: localPrice.currency.toLowerCase(),
                nickname: localPrice.nickname || undefined,
                active: true,
                recurring: recurring
                  ? {
                      interval: recurring.interval,
                    }
                  : undefined,
                metadata: { source: 'supersquad-seed' },
              });
              stripePriceId = newPrice.id;
              console.log(`     🆕 Preço criado: ${newPrice.id}`);
            }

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
            console.log(
              `     ✅ Preço já sincronizado: ${localPrice.stripePriceId}`,
            );
          }
        }

        console.log(`   ✅ ${localProduct.name} sincronizado`);
      } catch (error) {
        console.error(
          `   ❌ Erro ao processar ${localProduct.name}:`,
          error.message,
        );
      }
    }

    console.log('🎉 Sincronização com Stripe concluída!');
  } catch (error) {
    console.error('❌ Erro na sincronização:', error);
    console.log('💡 Continuando com IDs mock...');
  }
};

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

// Função melhorada para criar usuários (com Supabase)
const createUsers = async (usersData: any[]) => {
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

      const profile = await prisma.profile.upsert({
        where: { email: userData.email },
        update: {
          // Atualizar o ID se for diferente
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
        create: {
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

const prisma = new PrismaClient();

async function seedBasic() {
  console.log('🌱 [Basic Seed] Iniciando execução do seed básico...\n');

  // Seed Apps primeiro
  console.log('📱 Criando providers básicos...');
  await createProviders({ providers: PROVIDERS_CONSTANTS_SEED, prisma });

  // Seed Profiles para usuários do Supabase com autenticação
  console.log('👥 Criando usuários autenticados no Supabase...');
  const usersData = [
    {
      name: 'Pedro Silva',
      email: 'pedro@supersquad.com',
      password: '123456',
      role: 'ADMIN' as const,
      username: 'pedro-silva',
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
        name: 'Maria Santos',
        email: 'maria@supersquad.com',
        password: '123456',
        role: 'EDITOR' as const,
        username: 'maria-santos',
        bio: 'Product Manager especializada em produtos digitais e experiência do usuário',
      whatsapp: '+5511888888888',
      gender: 'female',
      birthDate: new Date('1985-08-20'),
      completedOnboarding: true,
      settings: {
        theme: 'light',
        notifications: true,
        language: 'pt-BR',
      },
    },
    {
      name: 'João Silva',
      email: 'joao@supersquad.com',
      password: '123456',
      role: 'ADMIN' as const,
      username: 'joao-silva',
      bio: 'Desenvolvedor Full Stack apaixonado por tecnologia e inovação',
      whatsapp: '+5511999999999',
      gender: 'male',
      birthDate: new Date('1990-05-15'),
      completedOnboarding: true,
      settings: {
        theme: 'dark',
        notifications: true,
        language: 'pt-BR',
      },
    },
  ];

  const createdProfiles = await createUsers(usersData);
  console.log('👥 Usuários autenticados criados:', createdProfiles.length);

  // Criar um modelo padrão
  console.log('🧠 Criando modelo padrão...');
  let defaultModel: any = null;

  // Tentar encontrar o provider zai primeiro
  const glmProvider = await prisma.provider.findUnique({
    where: { slug: 'zai' },
  });

  if (glmProvider) {
    // Se o provider existe, criar ou buscar o modelo
    defaultModel = await prisma.model.upsert({
      where: { slug: 'glm-4.5-flash' },
      update: {},
      create: {
        slug: 'glm-4.5-flash',
        name: 'GLM-4.5 Flash',
        description: 'Modelo padrão para testes',
        providerId: glmProvider.id,
      },
    });
    console.log(`✅ Modelo criado: ${defaultModel.name}`);
  } else {
    // Se o provider zai não existe, tentar encontrar qualquer modelo disponível
    console.log(
      '⚠️ Provider zai não encontrado. Buscando modelo alternativo...',
    );
    const availableModel = await prisma.model.findFirst({
      where: { status: 'published' },
    });

    if (availableModel) {
      defaultModel = availableModel;
      console.log(`✅ Usando modelo alternativo: ${defaultModel.name}`);
    } else {
      console.log(
        '⚠️ Nenhum modelo disponível encontrado. Criando agentes sem modelo...',
      );
    }
  }

  // Seed Products and Prices (usando o sistema Product/Price existente)
  console.log('💳 Criando produtos e preços...');
  try {
    await createPlansAndPrices({ products: PRODUCTS_SEED, prisma });
    console.log('✅ Produtos e preços criados com sucesso!');
  } catch (error: any) {
    if (error.code === 'P2021') {
      console.log(
        '⚠️ Tabelas de produtos não existem. Execute as migrações primeiro.',
      );
      console.log('💡 Use: pnpm run prisma:deploy ou pnpm run prisma:reset');
    } else {
      console.error('💥 Erro ao criar produtos e preços:', error);
      throw error;
    }
  }

  // Seed Organization
  console.log('🏢 Criando organização de exemplo...');
  const organization = await prisma.organization.upsert({
    where: { id: 'seed-org-1' },
    update: {},
    create: {
      id: 'seed-org-1',
      name: 'Organização de Exemplo',
      slug: 'org-exemplo',
      inviteCode: 'ORG123',
      createdById: createdProfiles[0].id, // Usar o ID do Pedro
    },
  });
  console.log(`✅ Organização criada: ${organization.name}`);

  // Criar workspaces e elementos para cada usuário
  console.log('🏢 Criando workspaces e elementos para cada usuário...');
  for (const profile of createdProfiles) {
    console.log(`\n📋 Processando usuário: ${profile.name}`);

    // 1. Criar Workspace
    const workspace = await prisma.workspace.upsert({
      where: { slug: `workspace-${profile.username}` },
      update: {},
      create: {
        name: `Workspace do ${profile.name.split(' ')[0]}`,
        description: `Workspace pessoal do ${profile.name}`,
        slug: `workspace-${profile.username}`,
        is_default: true,
        settings: {
          theme: profile.settings?.theme || 'light',
          features: ['basic', 'testing'],
        },
        createdById: profile.id,
      },
    });

    // 2. Criar vínculo de workspace
    await prisma.workspaceMember.upsert({
      where: {
        profileId_workspaceId: {
          profileId: profile.id,
          workspaceId: workspace.id,
        },
      },
      update: {},
      create: {
        profileId: profile.id,
        workspaceId: workspace.id,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });

    // 3. Definir workspace como selecionado
    await prisma.profile.update({
      where: { id: profile.id },
      data: { workspaceSelectedId: workspace.id },
    });

    console.log(`✅ Workspace criado: ${workspace.name}`);

    // 4. Criar MCP Servers e Flow para o Pedro
    if (profile.email === 'pedro@supersquad.com') {
      console.log('🚀 Criando MCP Servers para o Pedro...');
      try {
        await seedMcpServers();
        console.log('✅ MCP Servers criados com sucesso!');
      } catch (error) {
        console.error('❌ Erro ao criar MCP Servers:', error);
      }

      console.log('🛒 Criando Flow de Vendas para o Pedro...');
      try {
        await seedSalesFlow();
        console.log('✅ Flow de Vendas criado com sucesso!');
      } catch (error) {
        console.error('❌ Erro ao criar Flow de Vendas:', error);
      }
    }

    // 5. Criar Contacts para o workspace
    console.log(`📞 Criando contatos para ${profile.name}...`);
    const contactsData = [
      {
        name: 'Ana Costa',
        email: 'ana.costa@email.com',
        phone: '+5511999999991',
        photoUrl:
          'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      },
      {
        name: 'Carlos Rodrigues',
        email: 'carlos.rodrigues@email.com',
        phone: '+5511999999992',
        photoUrl:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      },
      {
        name: 'Fernanda Lima',
        email: 'fernanda.lima@email.com',
        phone: '+5511999999993',
        photoUrl:
          'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      },
    ];

    for (const contactData of contactsData) {
      await prisma.contact.create({
        data: {
          ...contactData,
          workspaceId: workspace.id,
        },
      });
    }
    console.log(`✅ ${contactsData.length} contatos criados`);

    // 5. Criar Flows para o workspace
    console.log(`🔄 Criando fluxos para ${profile.name}...`);

    // Criar apenas 1 flow "Fluxo de Vendas" para o usuário pedro@seeds/
    if (profile.email === 'pedro@supersquad.com') {
      const flowData = {
        name: 'Fluxo de Vendas',
        description: 'Fluxo automatizado para qualificação de leads',
        status: 'ACTIVE' as const,
        definition: {
          nodes: [
            { id: '1', type: 'trigger', data: { event: 'new_lead' } },
            { id: '2', type: 'action', data: { action: 'send_welcome' } },
            { id: '3', type: 'condition', data: { condition: 'has_interest' } },
          ],
          edges: [
            { source: '1', target: '2' },
            { source: '2', target: '3' },
          ],
        },
      };

      await prisma.flow.create({
        data: {
          ...flowData,
          workspaceId: workspace.id,
        },
      });
      console.log(`✅ 1 fluxo criado para ${profile.name}`);
    } else {
      console.log(`⏭️ Pulando criação de fluxos para ${profile.name}`);
    }

    // 6. Criar Projects para o workspace
    console.log(`📋 Criando projects para ${profile.name}...`);

    const projectsData = [
      {
        name: 'Project de Vendas',
        description: 'Acompanhamento de oportunidades de venda',
      },
      {
        name: 'Tarefas do Projeto',
        description: 'Organização de tarefas e atividades',
      },
      {
        name: 'Suporte ao Cliente',
        description: 'Tickets e solicitações de suporte',
      },
    ];

    for (const projectData of projectsData) {
      // Verificar se o project já existe no workspace deste usuário
      const existingProject = await prisma.project.findFirst({
        where: {
          name: projectData.name,
          workspaceId: workspace.id,
        },
      });

      let project;
      if (existingProject) {
        console.log(
          `⏭️ Project "${projectData.name}" já existe no workspace de ${profile.name}, pulando...`,
        );
        project = existingProject;
      } else {
        project = await prisma.project.create({
          data: {
            ...projectData,
            workspaceId: workspace.id,
            createdBy: profile.id,
          },
        });
        console.log(
          `✅ Project criado: ${project.name} no workspace de ${profile.name}`,
        );
      }

      // Criar stages para cada project
      const stageNames =
        projectData.name === 'Project de Vendas'
          ? ['Leads', 'Qualificados', 'Proposta', 'Negociação', 'Fechado']
          : projectData.name === 'Tarefas do Projeto'
            ? ['A Fazer', 'Em Andamento', 'Revisão', 'Concluído']
            : ['Novo', 'Em Análise', 'Em Andamento', 'Resolvido'];

      for (let i = 0; i < stageNames.length; i++) {
        // Verificar se o stage já existe no project
        const existingStage = await prisma.projectStage.findFirst({
          where: {
            name: stageNames[i],
            projectId: project.id,
          },
        });

        if (existingStage) {
          console.log(
            `⏭️ Stage "${stageNames[i]}" já existe no project "${project.name}", pulando...`,
          );
        } else {
          await prisma.projectStage.create({
            data: {
              name: stageNames[i],
              order: i,
              projectId: project.id,
            },
          });
          console.log(
            `✅ Stage criado: ${stageNames[i]} no project "${project.name}"`,
          );
        }
      }
    }
    console.log(
      `✅ ${projectsData.length} projects criados com suas stages para ${profile.name}`,
    );

    // 7. Criar Agents para o workspace
    console.log(`🤖 Criando agentes para ${profile.name}...`);

    // Verificar se temos um modelo válido antes de criar os agentes
    if (!defaultModel?.id) {
      console.log(
        '⚠️ Nenhum modelo válido encontrado. Pulando criação de agentes...',
      );
    } else {
      console.log(
        `📋 Usando modelo: ${defaultModel.name} (ID: ${defaultModel.id})`,
      );

      const agentsData = [
        {
          name: 'Assistente de Vendas',
          slug: `assistente-vendas-${profile.username}`,
          instructions:
            'Você é um assistente especializado em vendas. Ajude a qualificar leads e responder dúvidas sobre produtos.',
          description: 'Agente especializado em vendas e qualificação de leads',
          category: 'sales',
          modelId: defaultModel.id,
          status: 'ACTIVE' as const,
        },
        {
          name: 'Suporte ao Cliente',
          slug: `suporte-cliente-${profile.username}`,
          instructions:
            'Você é um agente de suporte ao cliente. Ajude a resolver problemas e responder perguntas frequentes.',
          description: 'Agente de suporte ao cliente',
          category: 'support',
          modelId: defaultModel.id,
          status: 'ACTIVE' as const,
        },
      ];

      for (const agentData of agentsData) {
        await prisma.agent.upsert({
          where: { slug: agentData.slug },
          update: {
            modelId: agentData.modelId, // Atualizar o modelId mesmo se o agente já existir
          },
          create: {
            ...agentData,
            workspaceId: workspace.id,
            createdById: profile.id,
          },
        });
      }
      console.log(`✅ ${agentsData.length} agentes criados`);
    }

    // 8. Criar Billing para o workspace
    console.log(`💳 Criando assinatura para ${profile.name}...`);

    // Escolher um plano baseado no usuário
    const planSlug =
      profile.username === 'pedro-silva'
        ? 'pro'
        : profile.username === 'maria-santos'
          ? 'plus'
          : 'free';

    // Buscar o produto e preço correspondente
    const product = await prisma.product.findUnique({
      where: { slug: planSlug },
      include: { prices: true },
    });

    if (product && product.prices.length > 0) {
      const selectedPrice = product.prices[0]; // Usar o primeiro preço disponível

      // Criar assinatura
      const currentDate = new Date();
      const nextMonth = new Date(currentDate);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const subscription = await prisma.billingSubscription.upsert({
        where: { workspaceId: workspace.id },
        update: {},
        create: {
          workspaceId: workspace.id,
          priceId: selectedPrice.id,
          stripeSubscriptionId: `sub_seed_${workspace.id}`,
          stripeCustomerId: `cus_seed_${profile.id}`,
          status: 'ACTIVE' as const,
          currentPeriodStart: currentDate,
          currentPeriodEnd: nextMonth,
          cancelAtPeriodEnd: false,
          metadata: {
            seedUser: profile.username,
            planType: planSlug,
          },
        },
      });

      // Criar conta de billing
      await prisma.billingAccount.upsert({
        where: { workspaceId: workspace.id },
        update: {},
        create: {
          workspaceId: workspace.id,
          subscriptionId: subscription.id,
          defaultPayment: 'card',
          status: 'ACTIVE' as const,
          metadata: {
            seedUser: profile.username,
            paymentMethod: 'credit_card',
          },
        },
      });

      // Criar status do serviço
      await prisma.serviceStatus.upsert({
        where: { workspaceId: workspace.id },
        update: {},
        create: {
          workspaceId: workspace.id,
          subscriptionStatus: 'ACTIVE' as const,
          billingStatus: 'ACTIVE' as const,
          isSuspended: false,
          lastPaymentDate: currentDate,
          nextPaymentDate: nextMonth,
          metadata: {
            seedUser: profile.username,
            planName: product.name,
          },
        },
      });

      // Criar fatura de exemplo
      const invoice = await prisma.billingInvoice.create({
        data: {
          subscriptionId: subscription.id,
          stripeInvoiceId: `inv_seed_${workspace.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          amountDue: selectedPrice.unitAmount, // Já está em centavos
          amountPaid: selectedPrice.unitAmount,
          currency: selectedPrice.currency,
          status: 'PAID' as const,
          billingReason: 'subscription_create',
          paymentStatus: 'SUCCEEDED' as const,
          dueDate: currentDate,
          paidAt: currentDate,
          metadata: {
            seedUser: profile.username,
            planName: product.name,
          },
        },
      });

      // Criar transação de exemplo
      await prisma.billingTransaction.create({
        data: {
          invoiceId: invoice.id,
          type: 'CHARGE' as const,
          amount: selectedPrice.unitAmount / 100, // Converter de centavos para reais
          currency: selectedPrice.currency,
          status: 'SUCCEEDED' as const,
          metadata: {
            seedUser: profile.username,
            planName: product.name,
          },
        },
      });

      console.log(
        `✅ Assinatura criada: ${product.name} (R$ ${(selectedPrice.unitAmount / 100).toFixed(2)})`,
      );
    }

    console.log(`✅ Concluído para ${profile.name}\n`);
  }

  // 9. Executar seed de subscriptions reais do Stripe
  console.log('\n💳 Executando seed de subscriptions reais do Stripe...');
  try {
    await seedSubscriptions();
    console.log('✅ Subscriptions reais criadas com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao criar subscriptions reais:', error);
    console.log('ℹ️ Continuando com apenas subscriptions de seed...');
  }

  console.log('\n🎉 [Basic Seed] Todos os seeds foram executados com sucesso!');
  console.log('\n🔑 Credenciais de acesso:');
  createdProfiles.forEach((profile) => {
    console.log(`   👤 ${profile.name}: ${profile.email} / 123456`);
  });
  console.log('\n📊 Resumo do que foi criado:');
  console.log('   • 3 Profiles com workspaces completos');
  console.log('   • 9 Contacts (3 por workspace)');
  console.log('   • 1 Flow (Fluxo de Vendas para Pedro)');
  console.log('   • 3 MCP Servers (AnyCrawl, UPS, Teste para Pedro)');
  console.log('   • 9 Projects com stages (3 por workspace)');
  console.log('   • 6 Agents (2 por workspace)');
  console.log('   • 3 Billing Plans (Básico, Profissional, Enterprise)');
  console.log('   • 3 Billing Subscriptions (1 por workspace)');
  console.log('   • 3 Billing Accounts (1 por workspace)');
  console.log('   • 3 Service Status (1 por workspace)');
  console.log('   • 3 Billing Invoices (1 por workspace)');
  console.log('   • 3 Billing Transactions (1 por workspace)');
  console.log('   • 1 Organization');
  console.log('   • Apps e Models básicos');
  console.log('   • Subscriptions reais do Stripe (se configurado)');
  console.log('\n💳 Planos atribuídos:');
  console.log('   • Pedro Silva: Plano Pro (R$ 99,00)');
  console.log('   • Maria Santos: Plano Plus (R$ 29,00)');
  console.log('   • João Silva: Plano Free (R$ 0,00)');
}

const createProviders = async ({
  providers,
  prisma,
}: {
  prisma: PrismaClient;
  providers: Prisma.ProviderCreateInput[];
}) => {
  try {
    for (const provider of providers) {
      const appCreated = await prisma.provider.upsert({
        where: { slug: provider.slug },
        update: {},
        create: provider,
      });
      console.log(`✅ App criado/atualizado: ${appCreated.name}`);
    }
  } catch (error) {
    console.error('💥 [Basic Seed] Erro ao criar providers:', error);
  }
};

const createBasicAgent = async ({
  agent,
  prisma,
}: {
  prisma: PrismaClient;
  agent: Prisma.AgentCreateInput;
}) => {
  const agentCreated: Agent = await prisma.agent.upsert({
    where: { id: agent.id },
    update: {},
    create: agent,
  });
  return agentCreated;
};

const createPlansAndPrices = async ({
  products: productsData,
  prisma,
}: {
  prisma: PrismaClient;
  products: Prisma.ProductCreateInput[];
}) => {
  try {
    for (const productData of productsData) {
      console.log(`📦 Criando produto: ${productData.name}`);

      // Preparar dados do produto sem os preços para o upsert
      const { prices, ...productDataWithoutPrices } = productData;

      const product = await prisma.product.upsert({
        where: { slug: productData.slug },
        update: {
          name: productData.name,
          description: productData.description,
          stripeProductId: productData.stripeProductId,
          active: productData.active,
          images: productData.images as any,
          marketingFeatures: productData.marketingFeatures as any,
          limits: productData.limits as any,
          metadata: productData.metadata as any,
        },
        create: productDataWithoutPrices,
      });

      console.log(`✅ Produto ${product.name} criado/atualizado com sucesso!`);

      // Criar preços se existirem
      if (prices?.create && Array.isArray(prices.create)) {
        for (const priceData of prices.create) {
          await prisma.price.upsert({
            where: { id: priceData.id },
            update: {
              stripePriceId: priceData.stripePriceId,
              unitAmount: priceData.unitAmount,
              unitAmountDecimal: priceData.unitAmountDecimal,
              lookupKey: priceData.lookupKey,
              nickname: priceData.nickname,
              recurring: priceData.recurring as any,
              metadata: priceData.metadata as any,
            },
            create: {
              ...priceData,
              productId: product.id,
              recurring: priceData.recurring as any,
              metadata: priceData.metadata as any,
            },
          });
          console.log(
            `💰 Preço: ${priceData.nickname} - $${(priceData.unitAmount / 100).toFixed(2)}`,
          );
        }
      }
    }

    // Listar produtos criados
    const createdProducts = await prisma.product.findMany({
      include: {
        prices: true,
      },
    });

    console.log('\n📋 Resumo dos produtos criados:');
    createdProducts.forEach((product) => {
      console.log(
        `  • ${product.name} (${product.slug}) - ${product.prices.length} preços`,
      );
    });

    // Sincronizar com Stripe automaticamente
    console.log('\n🔄 Iniciando sincronização automática com Stripe...');
    try {
      await syncWithStripe(prisma);
      console.log('✅ Sincronização automática concluída!');
    } catch (error) {
      console.error('⚠️ Erro na sincronização automática:', error);
      console.log(
        '💡 Os produtos foram criados localmente, mas podem ter IDs mock',
      );
    }
  } catch (error) {
    console.error('💥 [Basic Seed] Erro ao criar planos e preços:', error);
    throw error;
  }
};

seedBasic()
  .then(async () => {
    await prisma.$disconnect();
    console.log('🔌 [Basic Seed] Conexão com o banco de dados fechada');
  })
  .catch(async (e) => {
    console.error('💥 [Basic Seed] Erro durante a execução:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
