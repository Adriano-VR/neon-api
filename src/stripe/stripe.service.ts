import { Injectable, NotFoundException } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { StripeClient } from './stripe.client';

// Types para Stripe Customer
export type CreateStripeCustomerInput = {
  stripeCustomer_id: string;
  user_id: string;
  email: string;
  name?: string;
  phone?: string;
  address?: any;
  metadata?: any;
};

export type UpdateStripeCustomerInput = {
  user_id?: string;
  email?: string;
  name?: string;
  phone?: string;
  address?: any;
  metadata?: any;
};

// Types para Stripe Subscription
export type CreateStripeSubscriptionInput = {
  stripeSubscription_id: string;
  customer_id: string;
  status: string;
  plan_id: string;
  plan_name: string;
  price_id: string;
  amount: number;
  currency?: string;
  interval: string;
  current_period_start: Date;
  current_period_end: Date;
  cancel_at_period_end?: boolean;
  canceled_at?: Date;
  trial_start?: Date;
  trial_end?: Date;
  metadata?: any;
};

export type UpdateStripeSubscriptionInput = {
  status?: string;
  plan_id?: string;
  plan_name?: string;
  price_id?: string;
  amount?: number;
  currency?: string;
  interval?: string;
  current_period_start?: Date;
  current_period_end?: Date;
  cancel_at_period_end?: boolean;
  canceled_at?: Date;
  trial_start?: Date;
  trial_end?: Date;
  metadata?: any;
};

// Types para Stripe Invoice
export type CreateStripeInvoiceInput = {
  stripeInvoice_id: string;
  customer_id: string;
  subscription_id?: string;
  amount_due: number;
  amount_paid: number;
  currency?: string;
  status: string;
  billing_reason?: string;
  invoice_pdf?: string;
  hosted_invoice_url?: string;
  payment_intent?: string;
  payment_status: string;
  due_date?: Date;
  paid_at?: Date;
  metadata?: any;
};

export type UpdateStripeInvoiceInput = {
  amount_due?: number;
  amount_paid?: number;
  currency?: string;
  status?: string;
  billing_reason?: string;
  invoice_pdf?: string;
  hosted_invoice_url?: string;
  payment_intent?: string;
  payment_status?: string;
  due_date?: Date;
  paid_at?: Date;
  metadata?: any;
};

// Types para Stripe Payment Method
export type CreateStripePaymentMethodInput = {
  stripePaymentMethod_id: string;
  customer_id: string;
  type: string;
  card_brand?: string;
  card_last4?: string;
  card_exp_month?: number;
  card_exp_year?: number;
  is_default?: boolean;
  metadata?: any;
};

export type UpdateStripePaymentMethodInput = {
  type?: string;
  card_brand?: string;
  card_last4?: string;
  card_exp_month?: number;
  card_exp_year?: number;
  is_default?: boolean;
  metadata?: any;
};

@Injectable()
export class StripeService {
  private stripe: Stripe | null = null;

  constructor(private prisma: PrismaService) {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey) {
      this.stripe = new StripeClient().getClient();
    } else {
      console.warn(
        'STRIPE_SECRET_KEY not found. Stripe functionality will be limited.',
      );
    }
  }

  // ===== STRIPE CUSTOMER METHODS =====
  async getStripeCustomers(userId?: string) {
    const where: any = {};
    if (userId) {
      where.user_id = userId;
    }

    const customers = await this.prisma.stripeCustomer.findMany({
      where,
      include: {
        subscriptions: true,
        invoices: true,
        paymentMethods: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { data: customers };
  }

  async getStripeCustomer(id: string) {
    const customer = await this.prisma.stripeCustomer.findUnique({
      where: { id },
      include: {
        subscriptions: true,
        invoices: true,
        paymentMethods: true,
      },
    });

    if (!customer) {
      throw new NotFoundException(`Stripe customer with ID ${id} not found`);
    }

    return { data: customer };
  }

  async getStripeCustomerByStripeId(stripeCustomerId: string) {
    const customer = await this.prisma.stripeCustomer.findUnique({
      where: { stripeCustomerId: stripeCustomerId },
      include: {
        subscriptions: true,
        invoices: true,
        paymentMethods: true,
      },
    });

    if (!customer) {
      throw new NotFoundException(
        `Stripe customer with Stripe ID ${stripeCustomerId} not found`,
      );
    }

    return { data: customer };
  }

  async createStripeCustomer(data: CreateStripeCustomerInput) {
    const now = new Date();

    const customer = await this.prisma.stripeCustomer.create({
      data: {
        stripeCustomerId: data.stripeCustomer_id,
        userId: data.user_id,
        email: data.email,
        name: data.name,
        phone: data.phone,
        address: data.address || {},
        metadata: data.metadata || {},
        createdAt: now,
        updatedAt: now,
      },
      include: {
        subscriptions: true,
        invoices: true,
        paymentMethods: true,
      },
    });

    return { data: customer };
  }

  async updateStripeCustomer(id: string, data: UpdateStripeCustomerInput) {
    const existingCustomer = await this.prisma.stripeCustomer.findUnique({
      where: { id },
    });

    if (!existingCustomer) {
      throw new NotFoundException(`Stripe customer with ID ${id} not found`);
    }

    const updateData = {
      updated_at: new Date(),
    } as any;

    if (data.user_id !== undefined) updateData.user_id = data.user_id;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.name !== undefined) updateData.name = data.name;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.metadata !== undefined) updateData.metadata = data.metadata;

    const updatedCustomer = await this.prisma.stripeCustomer.update({
      where: { id },
      data: updateData,
      include: {
        subscriptions: true,
        invoices: true,
        paymentMethods: true,
      },
    });

    return { data: updatedCustomer };
  }

  async updateStripeCustomerByStripeId(
    stripeCustomerId: string,
    data: UpdateStripeCustomerInput,
  ) {
    const existingCustomer = await this.prisma.stripeCustomer.findUnique({
      where: { stripeCustomerId: stripeCustomerId },
    });

    if (!existingCustomer) {
      throw new NotFoundException(
        `Stripe customer with Stripe ID ${stripeCustomerId} not found`,
      );
    }

    const updateData = {
      updated_at: new Date(),
    } as any;

    if (data.user_id !== undefined) updateData.user_id = data.user_id;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.name !== undefined) updateData.name = data.name;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.metadata !== undefined) updateData.metadata = data.metadata;

    const updatedCustomer = await this.prisma.stripeCustomer.update({
      where: { stripeCustomerId: stripeCustomerId },
      data: updateData,
      include: {
        subscriptions: true,
        invoices: true,
        paymentMethods: true,
      },
    });

    return { data: updatedCustomer };
  }

  async deleteStripeCustomer(id: string) {
    const existingCustomer = await this.prisma.stripeCustomer.findUnique({
      where: { id },
    });

    if (!existingCustomer) {
      throw new NotFoundException(`Stripe customer with ID ${id} not found`);
    }

    await this.prisma.stripeCustomer.delete({
      where: { id },
    });

    return { message: 'Stripe customer deleted successfully' };
  }

  // ===== STRIPE SUBSCRIPTION METHODS =====
  async getStripeSubscriptions(customerId?: string) {
    const where: any = {};
    if (customerId) {
      where.customer_id = customerId;
    }

    const subscriptions = await this.prisma.stripeSubscription.findMany({
      where,
      include: {
        customer: true,
        invoices: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return { data: subscriptions };
  }

  async getStripeSubscription(id: string) {
    const subscription = await this.prisma.stripeSubscription.findUnique({
      where: { id },
      include: {
        customer: true,
        invoices: true,
      },
    });

    if (!subscription) {
      throw new NotFoundException(
        `Stripe subscription with ID ${id} not found`,
      );
    }

    return { data: subscription };
  }

  async getStripeSubscriptionByStripeId(stripeSubscriptionId: string) {
    const subscription = await this.prisma.stripeSubscription.findUnique({
      where: { stripeSubscriptionId: stripeSubscriptionId },
      include: {
        customer: true,
        invoices: true,
      },
    });

    if (!subscription) {
      throw new NotFoundException(
        `Stripe subscription with Stripe ID ${stripeSubscriptionId} not found`,
      );
    }

    return { data: subscription };
  }

  async createStripeSubscription(data: CreateStripeSubscriptionInput) {
    try {
      console.log('🔍 DEBUG - Criando subscription com dados:', {
        stripeSubscriptionId: data.stripeSubscription_id,
        customer_id: data.customer_id,
        status: data.status,
        plan_id: data.plan_id,
        plan_name: data.plan_name,
        price_id: data.price_id,
        amount: data.amount,
        currency: data.currency,
        interval: data.interval,
        current_period_start: data.current_period_start,
        current_period_end: data.current_period_end,
      });

      // Verificar se o customer existe
      const customer = await this.prisma.stripeCustomer.findUnique({
        where: { id: data.customer_id },
      });

      if (!customer) {
        console.error('❌ Customer não encontrado:', data.customer_id);
        throw new Error(`Customer with ID ${data.customer_id} not found`);
      }

      console.log('✅ Customer encontrado:', customer.id);

      const now = new Date();

      // Validar dados obrigatórios
      if (!data.stripeSubscription_id) {
        throw new Error('stripeSubscription_id is required');
      }
      if (!data.customer_id) {
        throw new Error('customer_id is required');
      }
      if (!data.status) {
        throw new Error('status is required');
      }
      if (!data.current_period_start) {
        throw new Error('current_period_start is required');
      }
      if (!data.current_period_end) {
        throw new Error('current_period_end is required');
      }

      const subscription = await this.prisma.stripeSubscription.create({
        data: {
          stripeSubscriptionId: data.stripeSubscription_id,
          customerId: data.customer_id,
          status: data.status,
          planId: data.plan_id,
          planName: data.plan_name,
          priceId: data.price_id,
          amount: data.amount,
          currency: data.currency || 'usd',
          interval: data.interval,
          currentPeriodStart: data.current_period_start,
          currentPeriodEnd: data.current_period_end,
          cancelAtPeriodEnd: data.cancel_at_period_end || false,
          canceledAt: data.canceled_at,
          trialStart: data.trial_start,
          trialEnd: data.trial_end,
          metadata: data.metadata || {},
          createdAt: now,
          updatedAt: now,
        },
        include: {
          customer: true,
          invoices: true,
        },
      });

      console.log('✅ Subscription criada com sucesso:', subscription.id);
      return { data: subscription };
    } catch (error) {
      console.error('❌ Erro ao criar subscription:', error);
      console.error('❌ Dados recebidos:', data);
      throw error;
    }
  }

  async updateStripeSubscription(
    id: string,
    data: UpdateStripeSubscriptionInput,
  ) {
    const existingSubscription =
      await this.prisma.stripeSubscription.findUnique({
        where: { id },
      });

    if (!existingSubscription) {
      throw new NotFoundException(
        `Stripe subscription with ID ${id} not found`,
      );
    }

    const updateData = {
      updated_at: new Date(),
    } as any;

    if (data.status !== undefined) updateData.status = data.status;
    if (data.plan_id !== undefined) updateData.plan_id = data.plan_id;
    if (data.plan_name !== undefined) updateData.plan_name = data.plan_name;
    if (data.price_id !== undefined) updateData.price_id = data.price_id;
    if (data.amount !== undefined) updateData.amount = data.amount;
    if (data.currency !== undefined) updateData.currency = data.currency;
    if (data.interval !== undefined) updateData.interval = data.interval;
    if (data.current_period_start !== undefined)
      updateData.current_period_start = data.current_period_start;
    if (data.current_period_end !== undefined)
      updateData.current_period_end = data.current_period_end;
    if (data.cancel_at_period_end !== undefined)
      updateData.cancel_at_period_end = data.cancel_at_period_end;
    if (data.canceled_at !== undefined)
      updateData.canceled_at = data.canceled_at;
    if (data.trial_start !== undefined)
      updateData.trial_start = data.trial_start;
    if (data.trial_end !== undefined) updateData.trial_end = data.trial_end;
    if (data.metadata !== undefined) updateData.metadata = data.metadata;

    const updatedSubscription = await this.prisma.stripeSubscription.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        invoices: true,
      },
    });

    return { data: updatedSubscription };
  }

  async deleteStripeSubscription(id: string) {
    const existingSubscription =
      await this.prisma.stripeSubscription.findUnique({
        where: { id },
      });

    if (!existingSubscription) {
      throw new NotFoundException(
        `Stripe subscription with ID ${id} not found`,
      );
    }

    await this.prisma.stripeSubscription.delete({
      where: { id },
    });

    return { message: 'Stripe subscription deleted successfully' };
  }

  // ===== STRIPE INVOICE METHODS =====
  async getStripeInvoices(customerId?: string, subscriptionId?: string) {
    const where: any = {};
    if (customerId) {
      where.customer_id = customerId;
    }
    if (subscriptionId) {
      where.subscription_id = subscriptionId;
    }

    const invoices = await this.prisma.stripeInvoice.findMany({
      where,
      include: {
        customer: true,
        subscription: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return { data: invoices };
  }

  async getStripeInvoice(id: string) {
    const invoice = await this.prisma.stripeInvoice.findUnique({
      where: { id },
      include: {
        customer: true,
        subscription: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException(`Stripe invoice with ID ${id} not found`);
    }

    return { data: invoice };
  }

  async getStripeInvoiceByStripeId(stripeInvoiceId: string) {
    const invoice = await this.prisma.stripeInvoice.findUnique({
      where: { stripeInvoiceId: stripeInvoiceId },
      include: {
        customer: true,
        subscription: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException(
        `Stripe invoice with Stripe ID ${stripeInvoiceId} not found`,
      );
    }

    return { data: invoice };
  }

  async createStripeInvoice(data: CreateStripeInvoiceInput) {
    try {
      console.log('🔍 DEBUG - Criando invoice com dados:', {
        stripeInvoiceId: data.stripeInvoice_id,
        customer_id: data.customer_id,
        subscription_id: data.subscription_id,
        amount_due: data.amount_due,
        amount_paid: data.amount_paid,
        currency: data.currency,
        status: data.status,
        payment_status: data.payment_status,
      });

      // Verificar se o customer existe
      const customer = await this.prisma.stripeCustomer.findUnique({
        where: { id: data.customer_id },
      });

      if (!customer) {
        console.error('❌ Customer não encontrado:', data.customer_id);
        throw new Error(
          `Customer with ID ${data.customer_id} not found for invoice`,
        );
      }

      console.log('✅ Customer encontrado:', customer.id);

      // Verificar se o subscription_id existe e é válido
      if (data.subscription_id) {
        console.log(
          '🔍 DEBUG - Verificando subscription_id:',
          data.subscription_id,
        );

        // Tentar encontrar a subscription local com retry
        let subscription: any = null;
        let attempts = 0;
        const maxAttempts = 3;
        const delay = 1000; // 1 segundo

        while (attempts < maxAttempts && !subscription) {
          subscription = await this.prisma.stripeSubscription.findUnique({
            where: { stripeSubscriptionId: data.subscription_id },
          });

          console.log(
            `🔍 DEBUG - Tentativa ${attempts + 1}/${maxAttempts} - Busca por subscription:`,
            {
              stripeSubscriptionId: data.subscription_id,
              subscriptionFound: !!subscription,
              subscriptionId: subscription?.id,
              subscriptionStripeId: subscription?.stripeSubscription_id,
            },
          );

          if (!subscription && attempts < maxAttempts - 1) {
            console.log(
              `⏳ Subscription não encontrada, aguardando ${delay}ms antes da próxima tentativa...`,
            );
            await new Promise((resolve) => setTimeout(resolve, delay));
          }

          attempts++;
        }

        if (subscription) {
          console.log(
            '✅ Subscription encontrada localmente:',
            subscription.id,
          );
          // Usar o ID local da subscription em vez do Stripe ID
          data.subscription_id = subscription.id;
        } else {
          console.warn(
            '⚠️ Subscription não encontrada após todas as tentativas, definindo como undefined:',
            data.subscription_id,
          );
          console.log(
            '🔍 DEBUG - Tentando buscar todas as subscriptions para debug...',
          );

          // Buscar todas as subscriptions para debug
          const allSubscriptions =
            await this.prisma.stripeSubscription.findMany({
              select: { id: true, stripeSubscriptionId: true, planName: true },
            });
          console.log(
            '🔍 DEBUG - Todas as subscriptions no banco:',
            allSubscriptions,
          );

          // Se não encontrar a subscription, definir como undefined para evitar FK constraint violation
          data.subscription_id = undefined;
        }
      } else {
        console.log(
          'ℹ️ Invoice sem subscription_id (pode ser uma invoice manual)',
        );
      }

      // Validar dados obrigatórios
      if (!data.stripeInvoice_id) {
        throw new Error('stripeInvoice_id is required');
      }
      if (!data.customer_id) {
        throw new Error('customer_id is required');
      }
      if (data.amount_due === undefined || data.amount_due === null) {
        throw new Error('amount_due is required');
      }
      if (data.amount_paid === undefined || data.amount_paid === null) {
        throw new Error('amount_paid is required');
      }
      if (!data.status) {
        throw new Error('status is required');
      }
      if (!data.payment_status) {
        throw new Error('payment_status is required');
      }

      const now = new Date();

      console.log('🔍 DEBUG - Dados finais para criação da invoice:', {
        stripeInvoiceId: data.stripeInvoice_id,
        customer_id: data.customer_id,
        subscription_id: data.subscription_id,
        amount_due: data.amount_due,
        amount_paid: data.amount_paid,
        currency: data.currency,
        status: data.status,
        payment_status: data.payment_status,
      });

      const invoice = await this.prisma.stripeInvoice.create({
        data: {
          stripeInvoiceId: data.stripeInvoice_id,
          customerId: data.customer_id,
          subscriptionId: data.subscription_id,
          amountDue: data.amount_due,
          amountPaid: data.amount_paid,
          currency: data.currency || 'usd',
          status: data.status,
          billingReason: data.billing_reason,
          invoicePdf: data.invoice_pdf,
          hostedInvoiceUrl: data.hosted_invoice_url,
          paymentIntent: data.payment_intent,
          paymentStatus: data.payment_status,
          dueDate: data.due_date,
          paidAt: data.paid_at,
          metadata: data.metadata || {},
          createdAt: now,
          updatedAt: now,
        },
        include: {
          customer: true,
          subscription: true,
        },
      });

      console.log('✅ Invoice criada com sucesso:', {
        id: invoice.id,
        stripeInvoiceId: invoice.stripeInvoiceId,
        customerId: invoice.customerId,
        subscriptionId: invoice.subscriptionId,
        subscription: invoice.subscriptionId
          ? {
              id: invoice.subscriptionId,
              stripeSubscriptionId: 'N/A', // Não temos acesso ao stripeSubscriptionId aqui
              plan_name: 'N/A', // Não temos acesso ao plan_name aqui
            }
          : null,
      });
      return { data: invoice };
    } catch (error) {
      console.error('❌ Erro ao criar invoice:', error);
      console.error('❌ Dados recebidos:', data);
      throw error;
    }
  }

  async updateStripeInvoice(id: string, data: UpdateStripeInvoiceInput) {
    const existingInvoice = await this.prisma.stripeInvoice.findUnique({
      where: { id },
    });

    if (!existingInvoice) {
      throw new NotFoundException(`Stripe invoice with ID ${id} not found`);
    }

    const updateData = {
      updated_at: new Date(),
    } as any;

    if (data.amount_due !== undefined) updateData.amount_due = data.amount_due;
    if (data.amount_paid !== undefined)
      updateData.amount_paid = data.amount_paid;
    if (data.currency !== undefined) updateData.currency = data.currency;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.billing_reason !== undefined)
      updateData.billing_reason = data.billing_reason;
    if (data.invoice_pdf !== undefined)
      updateData.invoice_pdf = data.invoice_pdf;
    if (data.hosted_invoice_url !== undefined)
      updateData.hosted_invoice_url = data.hosted_invoice_url;
    if (data.payment_intent !== undefined)
      updateData.payment_intent = data.payment_intent;
    if (data.payment_status !== undefined)
      updateData.payment_status = data.payment_status;
    if (data.due_date !== undefined) updateData.due_date = data.due_date;
    if (data.paid_at !== undefined) updateData.paid_at = data.paid_at;
    if (data.metadata !== undefined) updateData.metadata = data.metadata;

    const updatedInvoice = await this.prisma.stripeInvoice.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        subscription: true,
      },
    });

    return { data: updatedInvoice };
  }

  async deleteStripeInvoice(id: string) {
    const existingInvoice = await this.prisma.stripeInvoice.findUnique({
      where: { id },
    });

    if (!existingInvoice) {
      throw new NotFoundException(`Stripe invoice with ID ${id} not found`);
    }

    await this.prisma.stripeInvoice.delete({
      where: { id },
    });

    return { message: 'Stripe invoice deleted successfully' };
  }

  // ===== STRIPE PAYMENT METHOD METHODS =====
  async getStripePaymentMethods(customerId?: string) {
    const where: any = {};
    if (customerId) {
      where.customer_id = customerId;
    }

    const paymentMethods = await this.prisma.stripePaymentMethod.findMany({
      where,
      include: {
        customer: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return { data: paymentMethods };
  }

  // 🔄 BUSCAR MÉTODOS DE PAGAMENTO DIRETAMENTE DO STRIPE
  async getStripePaymentMethodsFromAPI(customerId: string) {
    console.log(`🔍 [StripeService] Buscando métodos de pagamento para customer: ${customerId}`);
    
    if (!this.stripe) {
      console.warn('⚠️ [StripeService] Stripe não configurado, retornando dados mock');
      // Retornar dados mock para desenvolvimento
      const mockData = [
        {
          id: `pm_mock_${Date.now()}`,
          type: 'card',
          card: {
            brand: 'visa',
            last4: '4242',
            exp_month: 12,
            exp_year: 2025,
          },
          metadata: {},
        },
      ];
      console.log(`📊 [StripeService] Retornando ${mockData.length} métodos mock`);
      return mockData;
    }

    try {
      console.log(`🚀 [StripeService] Fazendo chamada para Stripe API...`);
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      console.log(`✅ [StripeService] Encontrados ${paymentMethods.data.length} métodos de pagamento no Stripe`);
      return paymentMethods.data;
    } catch (error) {
      console.error('❌ [StripeService] Erro ao buscar métodos de pagamento do Stripe:', error);
      throw error;
    }
  }

  // 🎯 BUSCAR MÉTODO DE PAGAMENTO PADRÃO DO STRIPE
  async getDefaultPaymentMethodFromStripe(customerId: string) {
    if (!this.stripe) {
      console.warn('Stripe não configurado, retornando null');
      return null;
    }

    try {
      const customer = await this.stripe.customers.retrieve(customerId);
      
      if (customer.deleted) {
        return null;
      }

      // O método padrão está no campo default_source ou invoice_settings.default_payment_method
      const defaultPaymentMethodId = customer.invoice_settings?.default_payment_method;
      
      if (defaultPaymentMethodId) {
        const paymentMethod = await this.stripe.paymentMethods.retrieve(defaultPaymentMethodId as string);
        return paymentMethod;
      }

      return null;
    } catch (error) {
      console.error('Erro ao buscar método padrão do Stripe:', error);
      return null;
    }
  }

  async getStripePaymentMethod(id: string) {
    const paymentMethod = await this.prisma.stripePaymentMethod.findUnique({
      where: { id },
      include: {
        customer: true,
      },
    });

    if (!paymentMethod) {
      throw new NotFoundException(
        `Stripe payment method with ID ${id} not found`,
      );
    }

    return { data: paymentMethod };
  }

  async getStripePaymentMethodByStripeId(stripePaymentMethodId: string) {
    const paymentMethod = await this.prisma.stripePaymentMethod.findUnique({
      where: { stripePaymentMethodId: stripePaymentMethodId },
      include: {
        customer: true,
      },
    });

    if (!paymentMethod) {
      throw new NotFoundException(
        `Stripe payment method with Stripe ID ${stripePaymentMethodId} not found`,
      );
    }

    return { data: paymentMethod };
  }

  async createStripePaymentMethod(data: CreateStripePaymentMethodInput) {
    try {
      // Verificar se o customer existe
      const customer = await this.prisma.stripeCustomer.findUnique({
        where: { id: data.customer_id },
      });

      if (!customer) {
        throw new Error(
          `Customer with ID ${data.customer_id} not found for payment method`,
        );
      }

      const now = new Date();

      const paymentMethod = await this.prisma.stripePaymentMethod.create({
        data: {
          stripePaymentMethodId: data.stripePaymentMethod_id,
          customerId: data.customer_id,
          type: data.type,
          cardBrand: data.card_brand,
          cardLast4: data.card_last4,
          cardExpMonth: data.card_exp_month,
          cardExpYear: data.card_exp_year,
          isDefault: data.is_default || false,
          metadata: data.metadata || {},
          createdAt: now,
          updatedAt: now,
        },
        include: {
          customer: true,
        },
      });

      return { data: paymentMethod };
    } catch (error) {
      throw error;
    }
  }

  async updateStripePaymentMethod(
    id: string,
    data: UpdateStripePaymentMethodInput,
  ) {
    const existingPaymentMethod =
      await this.prisma.stripePaymentMethod.findUnique({
        where: { id },
      });

    if (!existingPaymentMethod) {
      throw new NotFoundException(
        `Stripe payment method with ID ${id} not found`,
      );
    }

    const updateData = {
      updated_at: new Date(),
    } as any;

    if (data.type !== undefined) updateData.type = data.type;
    if (data.card_brand !== undefined) updateData.card_brand = data.card_brand;
    if (data.card_last4 !== undefined) updateData.card_last4 = data.card_last4;
    if (data.card_exp_month !== undefined)
      updateData.card_exp_month = data.card_exp_month;
    if (data.card_exp_year !== undefined)
      updateData.card_exp_year = data.card_exp_year;
    if (data.is_default !== undefined) updateData.is_default = data.is_default;
    if (data.metadata !== undefined) updateData.metadata = data.metadata;

    const updatedPaymentMethod = await this.prisma.stripePaymentMethod.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
      },
    });

    return { data: updatedPaymentMethod };
  }

  async deleteStripePaymentMethod(id: string) {
    const existingPaymentMethod =
      await this.prisma.stripePaymentMethod.findUnique({
        where: { id },
      });

    if (!existingPaymentMethod) {
      throw new NotFoundException(
        `Stripe payment method with ID ${id} not found`,
      );
    }

    await this.prisma.stripePaymentMethod.delete({
      where: { id },
    });

    return { message: 'Stripe payment method deleted successfully' };
  }

  // ===== SUBSCRIPTION CANCELATION =====
  async cancelSubscription(id: string, cancelAtPeriodEnd: boolean = true) {
    try {
      // Buscar a assinatura no banco
      const subscription = await this.prisma.stripeSubscription.findUnique({
        where: { id },
        include: {
          customer: true,
        },
      });

      if (!subscription) {
        throw new NotFoundException(`Subscription with ID ${id} not found`);
      }

      let stripeSubscription: Stripe.Subscription | null = null;

      // Cancelar no Stripe se disponível
      if (this.stripe) {
        try {
          stripeSubscription = await this.stripe.subscriptions.update(
            subscription.stripeSubscriptionId,
            {
              cancel_at_period_end: cancelAtPeriodEnd,
            },
          );
        } catch (stripeError) {
          console.error('Error canceling in Stripe:', stripeError);
          // Continue with database update even if Stripe fails
        }
      } else {
        console.warn('Stripe not available, updating database only');
      }

      // Atualizar no banco de dados
      const updatedSubscription = await this.prisma.stripeSubscription.update({
        where: { id },
        data: {
          status:
            stripeSubscription?.status ||
            (cancelAtPeriodEnd ? 'ACTIVE' : 'canceled'),
          cancelAtPeriodEnd:
            stripeSubscription?.cancel_at_period_end ?? cancelAtPeriodEnd,
          canceledAt: stripeSubscription?.canceled_at
            ? new Date(stripeSubscription.canceled_at * 1000)
            : cancelAtPeriodEnd
              ? null
              : new Date(),
          updatedAt: new Date(),
        },
        include: {
          customer: true,
        },
      });

      return {
        data: updatedSubscription,
        message: cancelAtPeriodEnd
          ? 'Subscription will be canceled at the end of the current period'
          : 'Subscription canceled immediately',
      };
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  }
}
