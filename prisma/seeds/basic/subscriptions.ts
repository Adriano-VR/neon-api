import { PrismaClient } from '@prisma/client';
import { createStripeClient, createStripeSubscription } from '../../../scripts/utils/stripe-seed-utils';

const prisma = new PrismaClient();

async function seedSubscriptions() {
  console.log('💳 Iniciando seed de subscriptions reais...\n');

  try {
    // Primeiro, remover subscriptions seed existentes (apenas as que começam com sub_seed_)
    console.log('🧹 Removendo subscriptions seed antigas...');

    const deletedSubs = await prisma.billingSubscription.deleteMany({
      where: {
        stripeSubscriptionId: {
          startsWith: 'sub_seed_',
        },
      },
    });

    console.log(`✅ ${deletedSubs.count} subscriptions seed removidas\n`);

    // Criar subscriptions reais no Stripe
    console.log('🚀 Criando subscriptions reais no Stripe...');
    
    let stripe: any = null;
    try {
      stripe = createStripeClient();
      console.log('✅ Cliente Stripe criado com sucesso');
    } catch (error) {
      console.log(`⚠️ Stripe não configurado: ${error.message}`);
      console.log('ℹ️ Continuando sem billing real...');
    }
    
    if (stripe) {
      // Buscar workspaces existentes para criar assinaturas
      const workspaces = await prisma.workspace.findMany({
        include: {
          createdBy: true,
        },
        take: 5, // Limitar a 5 workspaces
      });
      
      // Mapeamento de planos para cada workspace (usando price IDs reais do Stripe)
      const workspacePlans = [
        { plan: 'Free', priceId: 'price_1S0iSRBWG81outtZ1M8BrqHz' },      // Free Monthly
        { plan: 'Plus', priceId: 'price_1S1RofBWG81outtZhHAKpHaL' },     // Plus Monthly
        { plan: 'Pro', priceId: 'price_1S16f5BWG81outtZkmjyKgXa' },      // Pro Monthly
        { plan: 'Plus+', priceId: 'price_1S1AslBWG81outtZylnA2qkc' },   // Plus+ Monthly
        { plan: 'Plus', priceId: 'price_1S1RofBWG81outtZhHAKpHaL' },    // Plus Monthly
      ];
      
      for (let i = 0; i < workspaces.length; i++) {
        const workspace = workspaces[i];
        const plan = workspacePlans[i];
        
        try {
          if (!workspace.createdBy) {
            console.log(`⚠️ Workspace ${workspace.name} não tem usuário criador, pulando...`);
            continue;
          }
          
          console.log(`🔄 Criando assinatura para: ${workspace.createdBy.name} (${plan.plan})`);
          
          const stripeData = await createStripeSubscription(
            stripe,
            {
              email: workspace.createdBy.email,
              name: workspace.createdBy.name,
              phone: workspace.createdBy.whatsapp || undefined,
            },
            plan.priceId,
            plan.plan,
          );
          
          // Buscar o price correto no banco
          const price = await prisma.price.findFirst({
            where: {
              stripePriceId: plan.priceId,
            },
          });

          if (!price) {
            console.log(`⚠️ Price não encontrado para ${plan.priceId}, pulando...`);
            continue;
          }

          // Criar nova subscription local com os dados do Stripe
          const currentDate = new Date();
          const nextMonth = new Date(currentDate);
          nextMonth.setMonth(nextMonth.getMonth() + 1);

          const subscription = await prisma.billingSubscription.create({
            data: {
              workspaceId: workspace.id,
              priceId: price.id,
              stripeSubscriptionId: stripeData.subscription.id,
              stripeCustomerId: stripeData.customer.id,
              status: 'ACTIVE',
              currentPeriodStart: currentDate,
              currentPeriodEnd: nextMonth,
              cancelAtPeriodEnd: false,
              metadata: {
                stripeCustomerPortalUrl: stripeData.customerPortalUrl,
                stripeSubscriptionStatus: stripeData.subscription.status,
                plan: plan.plan,
                source: 'stripe-seed',
              },
            },
          });

          // Atualizar ou criar conta de billing
          await prisma.billingAccount.upsert({
            where: { workspaceId: workspace.id },
            update: {
              subscriptionId: subscription.id,
              status: 'ACTIVE',
              metadata: {
                source: 'stripe-seed',
                paymentMethod: 'credit_card',
                plan: plan.plan,
              },
            },
            create: {
              workspaceId: workspace.id,
              subscriptionId: subscription.id,
              defaultPayment: 'card',
              status: 'ACTIVE',
              metadata: {
                source: 'stripe-seed',
                paymentMethod: 'credit_card',
                plan: plan.plan,
              },
            },
          });

          // Atualizar ou criar status do serviço
          await prisma.serviceStatus.upsert({
            where: { workspaceId: workspace.id },
            update: {
              subscriptionStatus: 'ACTIVE',
              billingStatus: 'ACTIVE',
              isSuspended: false,
              lastPaymentDate: currentDate,
              nextPaymentDate: nextMonth,
              metadata: {
                source: 'stripe-seed',
                planName: plan.plan,
              },
            },
            create: {
              workspaceId: workspace.id,
              subscriptionStatus: 'ACTIVE',
              billingStatus: 'ACTIVE',
              isSuspended: false,
              lastPaymentDate: currentDate,
              nextPaymentDate: nextMonth,
              metadata: {
                source: 'stripe-seed',
                planName: plan.plan,
              },
            },
          });
          
          console.log(`✅ Assinatura Stripe criada para ${workspace.createdBy.name}: ${stripeData.subscription.id}`);
        } catch (error) {
          console.error(`❌ Erro ao criar assinatura para ${workspace.createdBy?.email || 'usuário desconhecido'}: ${error.message}`);
        }
      }
      
      console.log('🎉 Assinaturas Stripe criadas com sucesso!');
    }

    console.log('\n📊 Verificando subscriptions criadas:');

    const subscriptions = await prisma.billingSubscription.findMany({
      include: {
        price: {
          include: { product: true },
        },
        workspace: {
          select: { name: true, slug: true },
        },
      },
    });

    console.log(`   ✅ ${subscriptions.length} subscriptions ativas:`);

    subscriptions.forEach((sub) => {
      const isReal = !sub.stripeSubscriptionId?.startsWith('sub_seed_');
      const status = isReal ? '🎯 REAL' : '🔧 SEED';

      console.log(
        `     ${status} ${sub.workspace.name}: ${sub.price.product.name} (${sub.status})`,
      );
      console.log(`       Stripe ID: ${sub.stripeSubscriptionId}`);
    });

    console.log('\n🎉 Seed de subscriptions concluído!');
  } catch (error) {
    console.error('❌ Erro durante o seed de subscriptions:', error);
    throw error;
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  seedSubscriptions()
    .then(() => {
      console.log('\n✅ Seed de subscriptions finalizado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Erro fatal no seed:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

export { seedSubscriptions };
