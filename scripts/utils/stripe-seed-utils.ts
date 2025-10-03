#!/usr/bin/env ts-node

import Stripe from 'stripe';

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

/**
 * Cria assinatura real no Stripe com cartão de teste
 */
export async function createStripeSubscription(
  stripe: Stripe,
  userData: {
    email: string;
    name: string;
    phone?: string;
  },
  priceId: string,
  planName: string,
): Promise<{
  customer: Stripe.Customer;
  subscription: Stripe.Subscription;
  customerPortalUrl?: string;
}> {
  try {
    log.blue(`🚀 Criando assinatura real no Stripe: ${userData.email} (${planName})`);

    // 1. Criar customer no Stripe
    const customer = await stripe.customers.create({
      email: userData.email,
      name: userData.name,
      phone: userData.phone,
      metadata: {
        source: 'supersquad-seed',
        plan: planName,
        created_at: new Date().toISOString(),
      },
    });

    log.success(`✅ Customer criado: ${customer.id}`);

    // 2. Criar cartão de teste usando token (mais seguro)
    const paymentMethod = await stripe.paymentMethods.create({
      type: 'card',
      card: {
        token: 'tok_visa', // Token de teste do Stripe (mais seguro)
      },
      billing_details: {
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        address: {
          line1: '123 Test Street',
          city: 'Test City',
          state: 'TS',
          postal_code: '12345',
          country: 'US',
        },
      },
    });

    log.success(`✅ Cartão de teste criado: ${paymentMethod.id}`);

    // 3. Anexar cartão ao customer
    await stripe.paymentMethods.attach(paymentMethod.id, {
      customer: customer.id,
    });

    // 4. Definir como método padrão
    await stripe.customers.update(customer.id, {
      invoice_settings: {
        default_payment_method: paymentMethod.id,
      },
    });

    log.success(`✅ Cartão anexado ao customer`);

    // 5. Criar assinatura real
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      metadata: {
        source: 'supersquad-seed',
        customer_email: userData.email,
        plan: planName,
      },
      // Para planos pagos, usar trial para criar assinatura ativa
      trial_period_days: planName === 'Free' ? undefined : 30, // 30 dias de trial
      payment_behavior: 'default_incomplete',
      payment_settings: {
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice.payment_intent'],
    });

    log.success(`✅ Assinatura criada: ${subscription.id} (Status: ${subscription.status})`);

    // 6. Gerar URL do Customer Portal
    let customerPortalUrl: string | undefined;
    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: customer.id,
        return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/billing`,
      });
      customerPortalUrl = session.url;
      log.success(`✅ Customer Portal URL gerada`);
    } catch (error) {
      log.warning(`⚠️ Não foi possível gerar Customer Portal URL: ${error.message}`);
    }

    log.green(`🎉 Assinatura real criada com sucesso!`);
    log.info(`   👤 Customer: ${customer.id}`);
    log.info(`   💳 Payment Method: ${paymentMethod.id}`);
    log.info(`   🔗 Subscription: ${subscription.id}`);
    log.info(`   📋 Plano: ${planName}`);

    return {
      customer,
      subscription,
      customerPortalUrl,
    };
  } catch (error: any) {
    log.error(`❌ Erro ao criar assinatura real: ${error.message}`);
    throw error;
  }
}

/**
 * Busca customer por email
 */
export async function getStripeCustomerByEmail(
  stripe: Stripe,
  email: string,
): Promise<Stripe.Customer | null> {
  try {
    const customers = await stripe.customers.list({
      email,
      limit: 1,
    });

    return customers.data[0] || null;
  } catch (error: any) {
    log.error(`❌ Erro ao buscar customer: ${error.message}`);
    return null;
  }
}

/**
 * Lista assinaturas de um customer
 */
export async function getStripeCustomerSubscriptions(
  stripe: Stripe,
  customerId: string,
): Promise<Stripe.Subscription[]> {
  try {
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 100,
    });

    return subscriptions.data;
  } catch (error: any) {
    log.error(`❌ Erro ao listar assinaturas: ${error.message}`);
    return [];
  }
}

/**
 * Cancela uma assinatura
 */
export async function cancelStripeSubscription(
  stripe: Stripe,
  subscriptionId: string,
): Promise<Stripe.Subscription> {
  try {
    log.orange(`❌ Cancelando assinatura: ${subscriptionId}`);
    
    const subscription = await stripe.subscriptions.cancel(subscriptionId);
    
    log.success(`✅ Assinatura cancelada: ${subscription.id}`);
    return subscription;
  } catch (error: any) {
    log.error(`❌ Erro ao cancelar assinatura: ${error.message}`);
    throw error;
  }
}

/**
 * Verifica se customer tem assinatura ativa
 */
export async function hasStripeActiveSubscription(
  stripe: Stripe,
  customerId: string,
): Promise<boolean> {
  try {
    const subscriptions = await getStripeCustomerSubscriptions(stripe, customerId);
    return subscriptions.some(sub => 
      ['active', 'trialing', 'past_due'].includes(sub.status)
    );
  } catch (error: any) {
    log.error(`❌ Erro ao verificar assinatura ativa: ${error.message}`);
    return false;
  }
}

/**
 * Cria cliente Stripe configurado
 */
export function createStripeClient(): Stripe {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  
  if (!stripeSecretKey) {
    throw new Error('❌ STRIPE_SECRET_KEY não configurada');
  }

  return new Stripe(stripeSecretKey, {
    apiVersion: '2025-07-30.basil',
  });
}
