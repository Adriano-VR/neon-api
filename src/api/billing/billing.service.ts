import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';
import { StripeClient } from '../../stripe';
import { StripeService } from '../../stripe/stripe.service';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private stripeService: StripeService,
  ) {
    const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
    if (stripeKey) {
      this.stripe = new StripeClient().getClient();
    } else {
      this.logger.warn(
        '⚠️ STRIPE_SECRET_KEY não configurada - funcionalidades de billing desabilitadas',
      );
    }
  }

  // Método utilitário para normalizar intervals
  private normalizeInterval(interval: string): string {
    const normalizedInterval = interval.toLowerCase();
    // Converter "year" para "yearly" para consistência com o frontend
    if (normalizedInterval === 'year') {
      return 'yearly';
    }
    if (normalizedInterval === 'month') {
      return 'monthly';
    }
    return normalizedInterval;
  }

  // 🎯 CRIAR CUSTOMER NO STRIPE
  async createStripeCustomer(
    workspaceId: string,
    email: string,
    name?: string,
  ) {
    this.logger.log('🎯 Criando customer no Stripe...');

    if (!this.stripe) {
      throw new Error('Stripe não configurado');
    }

    try {
      const customer = await this.stripe.customers.create({
        email,
        name,
        metadata: {
          workspaceId,
        },
      });

      this.logger.log(`✅ Customer criado com sucesso: ${customer.id}`);
      return customer;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar customer: ${error.message}`);
      throw error;
    }
  }

  // 💳 CRIAR ASSINATURA
  async createSubscription(
    workspaceId: string,
    planId: string,
    addonIds?: string[],
  ) {
    this.logger.log('💳 Criando assinatura...');

    if (!this.stripe) {
      throw new Error('Stripe não configurado');
    }

    try {
      // Buscar workspace e plano
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: workspaceId },
        include: {
          subscription: true,
          createdBy: true,
        },
      });

      if (!workspace) {
        throw new Error('Workspace não encontrado');
      }

      const price = await this.prisma.price.findUnique({
        where: { id: planId },
        include: { product: true },
      });

      if (!price) {
        throw new Error('Preço não encontrado');
      }

      // Verificar se já existe assinatura
      if (workspace.subscription) {
        throw new Error('Workspace já possui assinatura');
      }

      // Criar customer no Stripe
      const customer = await this.createStripeCustomer(
        workspaceId,
        workspace.createdBy?.email || 'workspace@supersquad.com',
        workspace.createdBy?.name || workspace.name,
      );

      // Criar assinatura no Stripe
      const stripeSubscription = await this.stripe.subscriptions.create({
        customer: customer.id,
        items: [{ price: price.stripePriceId! }],
        trial_period_days:
          (price.recurring as any)?.trial_period_days || undefined,
        metadata: {
          workspaceId,
          priceId: price.id,
        },
      });

      // Salvar no banco
      const subscription = await this.prisma.billingSubscription.create({
        data: {
          workspaceId,
          priceId: price.id,
          stripeSubscriptionId: stripeSubscription.id,
          stripeCustomerId: customer.id,
          status: this.mapStripeStatus(stripeSubscription.status) as any,
          currentPeriodStart: new Date(
            (stripeSubscription as any).current_period_start * 1000,
          ),
          currentPeriodEnd: new Date(
            (stripeSubscription as any).current_period_end * 1000,
          ),
          trialStart: stripeSubscription.trial_start
            ? new Date(stripeSubscription.trial_start * 1000)
            : null,
          trialEnd: stripeSubscription.trial_end
            ? new Date(stripeSubscription.trial_end * 1000)
            : null,
        },
      });

      // Criar conta de billing
      await this.prisma.billingAccount.create({
        data: {
          workspaceId,
          subscriptionId: subscription.id,
        },
      });

      // Criar status de serviço
      await this.prisma.serviceStatus.create({
        data: {
          workspaceId,
          subscriptionStatus: subscription.status,
          billingStatus: 'ACTIVE',
        },
      });

      // Adicionar addons se especificados
      if (addonIds && addonIds.length > 0) {
        await this.addAddonsToSubscription(subscription.id, addonIds);
      }

      this.logger.log(`✅ Assinatura criada com sucesso: ${subscription.id}`);
      return subscription;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar assinatura: ${error.message}`);
      throw error;
    }
  }

  // 🆓 CRIAR ASSINATURA GRATUITA (SEM STRIPE)
  async createFreeSubscription(workspaceId: string) {
    this.logger.log('🆓 Criando assinatura gratuita...');

    try {
      // Verificar se já existe assinatura
      const existingSubscription =
        await this.prisma.billingSubscription.findUnique({
          where: { workspaceId },
        });

      if (existingSubscription) {
        this.logger.log(`⚠️ Workspace ${workspaceId} já possui assinatura`);
        return existingSubscription;
      }

      // Buscar o plano gratuito
      const freeProduct = await this.prisma.product.findUnique({
        where: { slug: 'free' },
        include: { prices: true },
      });

      if (!freeProduct) {
        throw new Error('Plano gratuito não encontrado no sistema');
      }

      // Usar o primeiro preço disponível (geralmente mensal)
      const freePrice = freeProduct.prices[0];
      if (!freePrice) {
        throw new Error('Preço para plano gratuito não encontrado');
      }

      this.logger.log(
        `📦 Usando plano: ${freeProduct.name} (${freePrice.nickname})`,
      );

      // Calcular datas do período
      const currentDate = new Date();
      const nextMonth = new Date(currentDate);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      // Criar assinatura gratuita localmente (sem Stripe)
      const subscription = await this.prisma.billingSubscription.create({
        data: {
          workspaceId,
          priceId: freePrice.id,
          stripeSubscriptionId: null, // Sem integração com Stripe
          stripeCustomerId: null, // Sem customer no Stripe
          status: 'ACTIVE',
          currentPeriodStart: currentDate,
          currentPeriodEnd: nextMonth,
          cancelAtPeriodEnd: false,
          trialStart: null,
          trialEnd: null,
          metadata: {
            planType: 'free',
            source: 'auto-creation',
            createdAt: new Date().toISOString(),
            isFreePlan: true, // Marcação específica para plano gratuito
          },
        },
      });

      this.logger.log(`✅ Assinatura gratuita criada: ${subscription.id}`);

      // Criar conta de billing
      await this.prisma.billingAccount.create({
        data: {
          workspaceId,
          subscriptionId: subscription.id,
          defaultPayment: null,
          status: 'ACTIVE',
          metadata: {
            planType: 'free',
            source: 'auto-creation',
          },
        },
      });

      // Criar status de serviço
      await this.prisma.serviceStatus.create({
        data: {
          workspaceId,
          subscriptionStatus: 'ACTIVE',
          billingStatus: 'ACTIVE',
          isSuspended: false,
          metadata: {
            planType: 'free',
            source: 'auto-creation',
          },
        },
      });

      this.logger.log(
        `✅ Conta de billing e status de serviço criados para workspace: ${workspaceId}`,
      );

      return subscription;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao criar assinatura gratuita: ${error.message}`,
      );
      throw error;
    }
  }

  // 🔄 CONVERTER ASSINATURA GRATUITA PARA PAGA
  async convertFreeToPaidSubscription(
    workspaceId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
    newPriceId: string,
  ) {
    this.logger.log(
      `🔄 Convertendo assinatura gratuita para paga: ${workspaceId}`,
    );

    try {
      // Buscar assinatura existente
      const existingSubscription =
        await this.prisma.billingSubscription.findUnique({
          where: { workspaceId },
          include: { price: { include: { product: true } } },
        });

      if (!existingSubscription) {
        throw new Error('Assinatura não encontrada');
      }

      // Verificar se é realmente uma assinatura gratuita
      const metadata = existingSubscription.metadata as any;
      if (!metadata?.isFreePlan) {
        this.logger.log(
          `ℹ️ Assinatura não é gratuita, pulando conversão: ${workspaceId}`,
        );
        return existingSubscription;
      }

      this.logger.log(`🔄 Convertendo assinatura gratuita para paga...`);

      // Atualizar assinatura com IDs do Stripe
      const updatedSubscription = await this.prisma.billingSubscription.update({
        where: { workspaceId },
        data: {
          priceId: newPriceId,
          stripeSubscriptionId,
          stripeCustomerId,
          status: 'ACTIVE',
          metadata: {
            ...(existingSubscription.metadata as any),
            planType: 'paid',
            convertedFromFree: true,
            convertedAt: new Date().toISOString(),
            originalFreePlan: true,
          },
        },
      });

      this.logger.log(
        `✅ Assinatura convertida com sucesso: ${updatedSubscription.id}`,
      );
      this.logger.log(`💳 Stripe Customer ID: ${stripeCustomerId}`);
      this.logger.log(`🔗 Stripe Subscription ID: ${stripeSubscriptionId}`);

      return updatedSubscription;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao converter assinatura gratuita: ${error.message}`,
      );
      throw error;
    }
  }

  // 🔧 ADICIONAR ADDONS À ASSINATURA
  async addAddonsToSubscription(subscriptionId: string, addonIds: string[]) {
    this.logger.log('🔧 Adicionando addons à assinatura...');

    if (!this.stripe) {
      throw new Error('Stripe não configurado');
    }

    try {
      const subscription = await this.prisma.billingSubscription.findUnique({
        where: { id: subscriptionId },
        include: { price: true },
      });

      if (!subscription) {
        throw new Error('Assinatura não encontrada');
      }

      for (const addonId of addonIds) {
        const addon = await this.prisma.billingAddon.findUnique({
          where: { id: addonId },
        });

        if (!addon) {
          this.logger.warn(`⚠️ Addon não encontrado: ${addonId}`);
          continue;
        }

        // Criar preço no Stripe para o addon
        const price = await this.stripe.prices.create({
          unit_amount: Math.round(addon.price * 100),
          currency: addon.currency.toLowerCase(),
          recurring: {
            interval: addon.interval?.toLowerCase() as any,
          },
          product_data: {
            name: addon.name,
          },
        });

        // Adicionar item à assinatura no Stripe
        if (subscription.stripeSubscriptionId) {
          await this.stripe.subscriptionItems.create({
            subscription: subscription.stripeSubscriptionId,
            price: price.id,
          });
        }

        // Salvar no banco
        await this.prisma.billingSubscriptionAddon.create({
          data: {
            subscriptionId,
            addonId,
            stripePriceId: price.id,
          },
        });
      }

      this.logger.log(`✅ Addons adicionados com sucesso`);
    } catch (error) {
      this.logger.error(`❌ Erro ao adicionar addons: ${error.message}`);
      throw error;
    }
  }

  // 🛒 CRIAR PRODUTO NO MARKETPLACE
  async createMarketplaceProduct(data: {
    name: string;
    description?: string;
    type: 'AGENT' | 'SQUAD' | 'TEMPLATE';
    entityId: string;
    creatorId: string;
    workspaceId: string;
    pricingType: 'FREE' | 'ONE_TIME' | 'SUBSCRIPTION' | 'USAGE_BASED';
    price: number;
    currency?: string;
    interval?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
    trialDays?: number;
    commissionRate?: number;
  }) {
    this.logger.log('🛒 Criando produto no marketplace...');

    try {
      const product = await this.prisma.marketplaceProduct.create({
        data: {
          name: data.name,
          slug: data.name.toLowerCase().replace(/\s+/g, '-'),
          description: data.description,
          type: data.type,
          entityId: data.entityId,
          creatorId: data.creatorId,
          workspaceId: data.workspaceId,
          pricingType: data.pricingType,
          price: data.price,
          currency: data.currency || 'USD',
          interval: data.interval,
          trialDays: data.trialDays || 0,
          commissionRate: data.commissionRate || 0.1,
        },
      });

      this.logger.log(`✅ Produto criado: ${product.id}`);
      return product;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar produto: ${error.message}`);
      throw error;
    }
  }

  // 🛒 PROCESSAR COMPRA NO MARKETPLACE
  async processMarketplaceOrder(data: {
    productId: string;
    buyerId: string;
    buyerWorkspaceId: string;
    paymentMethodId?: string;
  }) {
    this.logger.log('🛒 Processando compra no marketplace...');

    if (!this.stripe) {
      throw new Error('Stripe não configurado');
    }

    try {
      const product = await this.prisma.marketplaceProduct.findUnique({
        where: { id: data.productId },
        include: { creator: true },
      });

      if (!product) {
        throw new Error('Produto não encontrado');
      }

      // Criar payment intent no Stripe
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(product.price * 100),
        currency: product.currency.toLowerCase(),
        payment_method: data.paymentMethodId,
        confirm: true,
        metadata: {
          productId: product.id,
          buyerId: data.buyerId,
          buyerWorkspaceId: data.buyerWorkspaceId,
        },
      });

      // Criar ordem
      const order = await this.prisma.marketplaceOrder.create({
        data: {
          productId: product.id,
          buyerId: data.buyerId,
          buyerWorkspaceId: data.buyerWorkspaceId,
          stripePaymentIntentId: paymentIntent.id,
          amount: product.price,
          currency: product.currency,
          status: 'PENDING',
          paymentStatus: 'PROCESSING',
        },
      });

      // Processar split de pagamento
      if (paymentIntent.status === 'succeeded') {
        await this.processMarketplaceSplit(order.id, product);
      }

      this.logger.log(`✅ Compra processada: ${order.id}`);
      return { order, paymentIntent };
    } catch (error) {
      this.logger.error(`❌ Erro ao processar compra: ${error.message}`);
      throw error;
    }
  }

  // 💸 PROCESSAR SPLIT DE PAGAMENTO
  private async processMarketplaceSplit(orderId: string, product: any) {
    this.logger.log('💸 Processando split de pagamento...');

    try {
      const order = await this.prisma.marketplaceOrder.findUnique({
        where: { id: orderId },
      });

      if (!order) {
        throw new Error('Ordem não encontrada');
      }

      const totalAmount = order.amount;
      const commissionAmount = totalAmount * product.commissionRate;
      const creatorAmount = totalAmount - commissionAmount;

      // Registrar transação de venda
      await this.prisma.marketplaceTransaction.create({
        data: {
          orderId,
          productId: product.id,
          type: 'SALE',
          amount: totalAmount,
          currency: order.currency,
          description: `Venda do produto ${product.name}`,
        },
      });

      // Registrar comissão da plataforma
      await this.prisma.marketplaceTransaction.create({
        data: {
          orderId,
          productId: product.id,
          type: 'COMMISSION',
          amount: commissionAmount,
          currency: order.currency,
          description: `Comissão da plataforma (${product.commissionRate * 100}%)`,
        },
      });

      // Criar payout para o criador
      await this.prisma.creatorPayout.create({
        data: {
          creatorId: product.creatorId,
          amount: creatorAmount,
          currency: order.currency,
          description: `Payout pela venda de ${product.name}`,
        },
      });

      // Atualizar status da ordem
      await this.prisma.marketplaceOrder.update({
        where: { id: orderId },
        data: {
          status: 'COMPLETED',
          paymentStatus: 'SUCCEEDED',
        },
      });

      this.logger.log(
        `✅ Split processado: Criador recebeu ${creatorAmount}, Plataforma recebeu ${commissionAmount}`,
      );
    } catch (error) {
      this.logger.error(`❌ Erro ao processar split: ${error.message}`);
    }
  }

  // 🔄 SUSPENDER SERVIÇOS POR INADIMPLÊNCIA
  async suspendServicesForNonPayment(workspaceId: string) {
    this.logger.log('🔄 Suspendo serviços por inadimplência...');

    try {
      await this.prisma.serviceStatus.update({
        where: { workspaceId },
        data: {
          isSuspended: true,
          suspendedAt: new Date(),
          suspendedReason: 'Falha no pagamento da assinatura',
          billingStatus: 'SUSPENDED',
        },
      });

      // Criar alerta
      await this.prisma.billingAlert.create({
        data: {
          workspaceId,
          serviceStatusId: (await this.prisma.serviceStatus.findUnique({
            where: { workspaceId },
          }))!.id,
          type: 'SERVICE_SUSPENDED',
          title: 'Serviços Suspensos',
          message:
            'Seus serviços foram suspensos devido a falha no pagamento. Atualize seus dados de pagamento para reativar.',
          severity: 'CRITICAL',
        },
      });

      this.logger.log(`✅ Serviços suspensos para workspace: ${workspaceId}`);
    } catch (error) {
      this.logger.error(`❌ Erro ao suspender serviços: ${error.message}`);
      throw error;
    }
  }

  // ✅ REATIVAR SERVIÇOS
  async reactivateServices(workspaceId: string) {
    this.logger.log('✅ Reativando serviços...');

    try {
      await this.prisma.serviceStatus.update({
        where: { workspaceId },
        data: {
          isSuspended: false,
          suspendedAt: null,
          suspendedReason: null,
          billingStatus: 'ACTIVE',
        },
      });

      // Marcar alertas como resolvidos
      await this.prisma.billingAlert.updateMany({
        where: {
          workspaceId,
          type: 'SERVICE_SUSPENDED',
          isResolved: false,
        },
        data: {
          isResolved: true,
        },
      });

      this.logger.log(`✅ Serviços reativados para workspace: ${workspaceId}`);
    } catch (error) {
      this.logger.error(`❌ Erro ao reativar serviços: ${error.message}`);
      throw error;
    }
  }

  // 📊 OBTER RELATÓRIO FINANCEIRO
  async getFinancialReport(
    workspaceId: string,
    startDate: Date,
    endDate: Date,
  ) {
    this.logger.log('📊 Gerando relatório financeiro...');

    try {
      const transactions = await this.prisma.billingTransaction.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          invoice: {
            include: {
              subscription: true,
            },
          },
        },
      });

      // Filtrar transações do workspace específico
      const workspaceTransactions = transactions.filter(
        (t) => t.invoice.subscription?.workspaceId === workspaceId,
      );

      const marketplaceTransactions =
        await this.prisma.marketplaceTransaction.findMany({
          where: {
            product: {
              workspaceId,
            },
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          include: {
            order: true,
            product: true,
          },
        });

      const totalRevenue = workspaceTransactions
        .filter((t) => t.type === 'CHARGE')
        .reduce((sum, t) => sum + t.amount, 0);

      const totalExpenses = workspaceTransactions
        .filter((t) => t.type === 'DEBIT')
        .reduce((sum, t) => sum + t.amount, 0);

      const marketplaceRevenue = marketplaceTransactions
        .filter((t) => t.type === 'SALE')
        .reduce((sum, t) => sum + t.amount, 0);

      const marketplaceCommissions = marketplaceTransactions
        .filter((t) => t.type === 'COMMISSION')
        .reduce((sum, t) => sum + t.amount, 0);

      this.logger.log(
        `✅ Relatório gerado: Receita total: ${totalRevenue}, Despesas: ${totalExpenses}`,
      );

      return {
        period: { startDate, endDate },
        billing: {
          totalRevenue,
          totalExpenses,
          netRevenue: totalRevenue - totalExpenses,
          transactions: workspaceTransactions.length,
        },
        marketplace: {
          totalRevenue: marketplaceRevenue,
          totalCommissions: marketplaceCommissions,
          netRevenue: marketplaceRevenue - marketplaceCommissions,
          transactions: marketplaceTransactions.length,
        },
        summary: {
          totalRevenue: totalRevenue + marketplaceRevenue,
          totalExpenses: totalExpenses + marketplaceCommissions,
          netRevenue:
            totalRevenue +
            marketplaceRevenue -
            (totalExpenses + marketplaceCommissions),
        },
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao gerar relatório: ${error.message}`);
      throw error;
    }
  }

  // 🔧 MÉTODOS AUXILIARES
  private mapStripeStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      active: 'ACTIVE',
      canceled: 'CANCELED',
      past_due: 'PAST_DUE',
      unpaid: 'UNPAID',
      trialing: 'TRIALING',
      incomplete: 'INCOMPLETE',
      incomplete_expired: 'INCOMPLETE_EXPIRED',
      paused: 'PAUSED',
    };
    return statusMap[status] || 'ACTIVE';
  }

  private mapInvoiceStatus(status: string): any {
    const statusMap: { [key: string]: any } = {
      draft: 'DRAFT',
      open: 'OPEN',
      paid: 'PAID',
      void: 'VOID',
      uncollectible: 'UNCOLLECTIBLE',
    };
    return statusMap[status] || 'DRAFT';
  }

  private mapPaymentStatus(invoiceStatus: string): any {
    const statusMap: { [key: string]: any } = {
      draft: 'PENDING',
      open: 'PENDING',
      paid: 'SUCCEEDED',
      void: 'CANCELED',
      uncollectible: 'FAILED',
    };
    return statusMap[invoiceStatus] || 'PENDING';
  }

  // 🛒 CRIAR SESSÃO DE CHECKOUT
  async createCheckoutSession(data: {
    workspaceId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    customerEmail?: string;
  }) {
    this.logger.log('🛒 Criando sessão de checkout no Stripe...');

    if (!this.stripe) {
      throw new Error('Stripe não configurado');
    }

    try {
      // Buscar workspace e preço
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: data.workspaceId },
        include: { createdBy: true },
      });

      if (!workspace) {
        throw new Error('Workspace não encontrado');
      }

      const price = await this.prisma.price.findUnique({
        where: { id: data.priceId },
        include: { product: true },
      });

      if (!price) {
        throw new Error('Preço não encontrado');
      }

      // Criar ou buscar customer no Stripe
      let stripeCustomerId: string;
      const existingSubscription =
        await this.prisma.billingSubscription.findUnique({
          where: { workspaceId: data.workspaceId },
        });

      if (existingSubscription?.stripeCustomerId) {
        // Verificar se o customer existe no Stripe antes de usar
        try {
          await this.stripe.customers.retrieve(
            existingSubscription.stripeCustomerId,
          );
          stripeCustomerId = existingSubscription.stripeCustomerId;
          this.logger.log(
            `✅ Customer existente encontrado: ${stripeCustomerId}`,
          );
        } catch (customerError) {
          this.logger.warn(
            `⚠️ Customer ${existingSubscription.stripeCustomerId} não existe no Stripe, criando novo...`,
          );

          // Customer não existe, criar um novo
          const customer = await this.stripe.customers.create({
            email: data.customerEmail || workspace.createdBy?.email,
            name: workspace.name,
            metadata: {
              workspaceId: data.workspaceId,
            },
          });
          stripeCustomerId = customer.id;

          // Atualizar o registro no banco com o novo customer ID
          await this.prisma.billingSubscription.update({
            where: { workspaceId: data.workspaceId },
            data: { stripeCustomerId: customer.id },
          });
        }
      } else {
        // Criar novo customer
        const customer = await this.stripe.customers.create({
          email: data.customerEmail || workspace.createdBy?.email,
          name: workspace.name,
          metadata: {
            workspaceId: data.workspaceId,
          },
        });
        stripeCustomerId = customer.id;
        this.logger.log(`✅ Novo customer criado: ${stripeCustomerId}`);
      }

      // Verificar se o price tem stripePriceId válido
      if (!price.stripePriceId) {
        throw new Error('Preço não está configurado no Stripe');
      }

      // Verificar se não é um ID de seed/mock ou se o preço existe no Stripe
      const isMockPrice =
        price.stripePriceId.includes('_seed_') ||
        (price.stripePriceId.startsWith('price_') &&
          !price.stripePriceId.startsWith('price_1')) ||
        price.stripePriceId === 'price_plus_monthly' ||
        price.stripePriceId === 'price_pro_monthly' ||
        price.stripePriceId === 'price_pro_annual';

      if (isMockPrice) {
        this.logger.warn(
          `⚠️ stripePriceId parece ser mock/seed: ${price.stripePriceId}`,
        );

        // Tentar criar o preço real no Stripe
        try {
          // Primeiro verificar se já existe um produto no Stripe ou criar um
          let stripeProductId = price.product.stripeProductId;

          // Verificar se o produto precisa ser criado (não existe, é seed, ou é um ID inválido)
          const needsNewProduct =
            !stripeProductId ||
            stripeProductId.includes('_seed_') ||
            stripeProductId.startsWith('prod_Stg');

          if (needsNewProduct) {
            // Criar produto no Stripe
            const stripeProduct = await this.stripe.products.create({
              name: price.product.name,
              description:
                price.product.description || `Plano ${price.product.name}`,
              metadata: {
                productId: price.product.id,
              },
            });

            stripeProductId = stripeProduct.id;

            // Atualizar produto no banco
            await this.prisma.product.update({
              where: { id: price.product.id },
              data: { stripeProductId: stripeProduct.id },
            });

            this.logger.log(`✅ Produto criado no Stripe: ${stripeProduct.id}`);
          }

          // Criar preço no Stripe
          const stripePrice = await this.stripe.prices.create({
            unit_amount: price.unitAmount,
            currency: price.currency.toLowerCase(),
            recurring: price.recurring as any,
            product: stripeProductId || undefined,
            metadata: {
              priceId: price.id,
              productId: price.product.id,
            },
          });

          // Atualizar o registro no banco com o stripePriceId real
          await this.prisma.price.update({
            where: { id: price.id },
            data: { stripePriceId: stripePrice.id },
          });

          this.logger.log(`✅ Preço real criado no Stripe: ${stripePrice.id}`);
          price.stripePriceId = stripePrice.id;
        } catch (priceError) {
          this.logger.error(
            `❌ Erro ao criar preço no Stripe: ${priceError.message}`,
          );
          throw new Error(
            `Erro ao configurar preço no Stripe: ${priceError.message}`,
          );
        }
      } else {
        // Verificar se o preço existe no Stripe
        try {
          await this.stripe.prices.retrieve(price.stripePriceId);
          this.logger.log(
            `✅ Preço existente verificado: ${price.stripePriceId}`,
          );
        } catch (priceError) {
          this.logger.warn(
            `⚠️ Preço ${price.stripePriceId} não existe no Stripe, criando...`,
          );

          // Preço não existe, criar um novo
          let stripeProductId = price.product.stripeProductId;

          // Verificar se o produto precisa ser criado
          const needsNewProduct =
            !stripeProductId ||
            stripeProductId.includes('_seed_') ||
            stripeProductId.startsWith('prod_Stg');

          if (needsNewProduct) {
            // Criar produto primeiro
            const stripeProduct = await this.stripe.products.create({
              name: price.product.name,
              description:
                price.product.description || `Plano ${price.product.name}`,
              metadata: {
                productId: price.product.id,
              },
            });

            stripeProductId = stripeProduct.id;

            await this.prisma.product.update({
              where: { id: price.product.id },
              data: { stripeProductId: stripeProduct.id },
            });
          }

          const stripePrice = await this.stripe.prices.create({
            unit_amount: price.unitAmount,
            currency: price.currency.toLowerCase(),
            recurring: price.recurring as any,
            product: stripeProductId || undefined,
            metadata: {
              priceId: price.id,
              productId: price.product.id,
            },
          });

          await this.prisma.price.update({
            where: { id: price.id },
            data: { stripePriceId: stripePrice.id },
          });

          this.logger.log(
            `✅ Preço criado após verificação: ${stripePrice.id}`,
          );
          price.stripePriceId = stripePrice.id;
        }
      }

      // Determinar o modo baseado no preço (RECURRING = subscription, ONE_TIME = payment)
      const isRecurring =
        price.type === 'RECURRING' ||
        (price.recurring && typeof price.recurring === 'object');
      const checkoutMode = isRecurring ? 'subscription' : 'payment';

      this.logger.log(
        `🛒 Criando checkout em modo: ${checkoutMode} (recurring: ${isRecurring})`,
      );

      // Configurar parâmetros de checkout com autocomplete
      const checkoutParams: any = {
        customer: stripeCustomerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: price.stripePriceId,
            quantity: 1,
          },
        ],
        mode: checkoutMode,
        success_url: data.successUrl,
        cancel_url: data.cancelUrl,
        metadata: {
          workspaceId: data.workspaceId,
          priceId: data.priceId,
        },
        billing_address_collection: 'required',
        customer_update: {
          address: 'auto',
        },
      };

      // Configurar dados de pagamento baseado no modo
      if (checkoutMode === 'payment') {
        checkoutParams.payment_intent_data = {
          setup_future_usage: 'off_session', // Para pagamentos únicos, salvar para uso futuro
        };
      } else {
        // Para assinaturas - verificar se já existe subscription_data
        if (!checkoutParams.subscription_data) {
          checkoutParams.subscription_data = {};
        }

        // Adicionar metadata
        checkoutParams.subscription_data.metadata = {
          workspaceId: data.workspaceId,
          priceId: data.priceId,
        };
      }

      // Criar sessão de checkout
      const session =
        await this.stripe.checkout.sessions.create(checkoutParams);

      return {
        id: session.id,
        url: session.url,
        status: session.status,
      };
    } catch (error) {
      this.logger.error(`❌ Erro no Stripe: ${error.message}`);
      throw error;
    }
  }

  // 🔔 MELHORAR WEBHOOK DO STRIPE
  async handleStripeWebhook(event: Stripe.Event) {
    this.logger.log(`🔔 Processando webhook: ${event.type}`);

    try {
      switch (event.type) {
        case 'checkout.session.completed':
          await this.handleCheckoutSessionCompleted(event.data.object);
          break;

        case 'customer.subscription.created':
          await this.handleSubscriptionCreated(event.data.object);
          break;

        case 'invoice.created':
          await this.handleInvoiceCreated(event.data.object);
          break;

        case 'invoice.finalized':
          await this.handleInvoiceFinalized(
            event.data.object as Stripe.Invoice,
          );
          break;

        case 'invoice.updated':
          await this.handleInvoiceUpdated(event.data.object);
          break;

        case 'invoice.payment_succeeded':
          await this.handleInvoicePaymentSucceeded(event.data.object);
          break;

        case 'invoice.payment_failed':
          await this.handleInvoicePaymentFailed(
            event.data.object as Stripe.Invoice,
          );
          break;

        case 'customer.subscription.updated':
          // Verificar se é cancelamento agendado
          if (event.data.object.cancel_at_period_end) {
            this.logger.log('📅 Cancelamento agendado detectado');
            await this.handleSubscriptionCancellationScheduled(
              event.data.object,
            );
          } else {
            // Verificar se é uma mudança de plano (upgrade ou downgrade)
            await this.handleSubscriptionUpdated(event.data.object);
          }
          break;

        case 'payment_method.attached':
          await this.handlePaymentMethodAttached(event.data.object);
          break;

        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object);
          break;

        case 'invoice.paid':
          await this.handleInvoicePaid(event.data.object as Stripe.Invoice);
          break;

        case 'invoice_payment.paid':
          await this.handleInvoicePaymentPaid(event.data.object);
          break;

        case 'charge.succeeded':
          await this.handleChargeSucceeded(event.data.object);
          break;

        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(event.data.object);
          break;

        case 'payment_intent.created':
          await this.handlePaymentIntentCreated(event.data.object);
          break;

        case 'invoiceitem.created':
          await this.handleInvoiceItemCreated(event.data.object);
          break;

        default:
          this.logger.log(`🔔 Evento não tratado: ${event.type}`);
      }
    } catch (error) {
      this.logger.error(`❌ Erro ao processar webhook: ${error.message}`);
      throw error;
    }
  }

  // 💳 PROCESSAR MÉTODO DE PAGAMENTO ANEXADO
  async handlePaymentMethodAttached(paymentMethod: Stripe.PaymentMethod) {
    this.logger.log(`💳 Processando método de pagamento anexado: ${paymentMethod.id}`);

    try {
      const customerId = paymentMethod.customer as string;
      
      if (!customerId) {
        this.logger.warn('⚠️ Customer ID não encontrado no método de pagamento');
        return;
      }

      // Buscar o customer no banco
      const customer = await this.prisma.stripeCustomer.findUnique({
        where: { stripeCustomerId: customerId },
      });

      if (!customer) {
        this.logger.warn(`⚠️ Customer não encontrado no banco: ${customerId}`);
        return;
      }

      // Verificar se o método já existe
      const existingMethod = await this.prisma.stripePaymentMethod.findFirst({
        where: {
          stripePaymentMethodId: paymentMethod.id,
          customerId: customer.id,
        },
      });

      if (existingMethod) {
        this.logger.log(`ℹ️ Método de pagamento já existe: ${paymentMethod.id}`);
        return;
      }

      // Criar o método de pagamento
      const newMethod = await this.prisma.stripePaymentMethod.create({
        data: {
          stripePaymentMethodId: paymentMethod.id,
          customerId: customer.id,
          type: paymentMethod.type,
          cardBrand: paymentMethod.card?.brand,
          cardLast4: paymentMethod.card?.last4,
          cardExpMonth: paymentMethod.card?.exp_month,
          cardExpYear: paymentMethod.card?.exp_year,
          isDefault: false, // Será definido pela lógica de sincronização
          metadata: paymentMethod.metadata || {},
        },
        include: {
          customer: true,
        },
      });

      this.logger.log(`✅ Método de pagamento criado: ${newMethod.id}`);

      // Verificar se deve ser o método padrão
      const allMethods = await this.prisma.stripePaymentMethod.findMany({
        where: { customerId: customer.id },
      });

      if (allMethods.length === 1) {
        // Se é o único método, torná-lo padrão
        await this.prisma.stripePaymentMethod.update({
          where: { id: newMethod.id },
          data: { isDefault: true },
        });
        this.logger.log(`✅ Único método definido como padrão: ${newMethod.id}`);
      }

    } catch (error) {
      this.logger.error(`❌ Erro ao processar método de pagamento anexado: ${error.message}`);
      throw error;
    }
  }

  async handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
    this.logger.log('✅ Checkout completado com sucesso');
    this.logger.log(`🔍 Session ID: ${session.id}`);
    this.logger.log(`🔍 Session mode: ${session.mode}`);
    this.logger.log(`🔍 Metadata:`, session.metadata);

    const { workspaceId, priceId } = session.metadata || {};

    if (!workspaceId || !priceId) {
      this.logger.error('❌ Metadata incompleta na sessão');
      this.logger.error(`🔍 workspaceId: ${workspaceId}, priceId: ${priceId}`);
      throw new Error('Metadata incompleta na sessão');
    }

    this.logger.log(
      `🔍 ProcessandoWorkspace: ${workspaceId}, Preço: ${priceId}`,
    );

    // Se for assinatura, criar registro no banco
    if (session.mode === 'subscription') {
      this.logger.log('📝 Modo assinatura detectado, criando registro...');

      let subscription: any;

      // Verificar se é um ID de teste (mock)
      if ((session.subscription as string).startsWith('sub_test_')) {
        this.logger.log(
          '🧪 Assinatura de teste detectada, usando dados mock...',
        );

        // Criar dados mock da assinatura
        const now = Math.floor(Date.now() / 1000);
        subscription = {
          id: session.subscription as string,
          customer: `cus_test_${Date.now()}`,
          current_period_start: now,
          current_period_end: now + 30 * 24 * 60 * 60, // 30 dias em segundos
          trial_start: null,
          trial_end: null,
        };
      } else {
        // Buscar assinatura real do Stripe
        subscription = await this.stripe.subscriptions.retrieve(
          session.subscription as string,
        );
      }

      this.logger.log(`✅ Assinatura obtida: ${subscription.id}`);
      this.logger.log(
        `🔍 Subscription data:`,
        JSON.stringify(subscription, null, 2),
      );

      // Validar e converter timestamps
      const currentPeriodStart = subscription.current_period_start
        ? new Date(subscription.current_period_start * 1000)
        : new Date();
      const currentPeriodEnd = subscription.current_period_end
        ? new Date(subscription.current_period_end * 1000)
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 dias default

      this.logger.log(`🔍 Converted dates:`, {
        currentPeriodStart: currentPeriodStart.toISOString(),
        currentPeriodEnd: currentPeriodEnd.toISOString(),
      });

      // 🆕 CRIAR OU ATUALIZAR STRIPE CUSTOMER NO BANCO (APENAS AQUI)
      const stripeCustomerId = subscription.customer as string;
      this.logger.log(`🔍 Processando Stripe Customer: ${stripeCustomerId}`);

      try {
        await this.createOrUpdateStripeCustomer({
          stripeCustomerId,
          workspaceId,
        });
      } catch (customerError) {
        this.logger.error(
          `❌ Erro ao processar StripeCustomer: ${customerError.message}`,
        );
        // Continuar com a criação da assinatura mesmo se houver erro no customer
      }

      // Verificar se é uma conversão de plano gratuito para pago
      const existingSubscription =
        await this.prisma.billingSubscription.findUnique({
          where: { workspaceId },
          include: { price: { include: { product: true } } },
        });

      let billingSubscription;

      const metadata = existingSubscription?.metadata as any;
      if (metadata?.isFreePlan) {
        // 🔄 CONVERSÃO DE PLANO GRATUITO PARA PAGO
        this.logger.log(
          `🔄 Detectada conversão de plano gratuito para pago: ${workspaceId}`,
        );

        billingSubscription = await this.convertFreeToPaidSubscription(
          workspaceId,
          subscription.customer as string,
          subscription.id,
          priceId,
        );
      } else {
        // 📝 CRIAÇÃO NORMAL DE ASSINATURA
        billingSubscription = await this.prisma.billingSubscription.upsert({
          where: { workspaceId },
          create: {
            workspaceId,
            priceId,
            stripeSubscriptionId: subscription.id,
            stripeCustomerId: subscription.customer as string,
            status: 'ACTIVE',
            currentPeriodStart,
            currentPeriodEnd,
            trialStart: subscription.trial_start
              ? new Date(subscription.trial_start * 1000)
              : null,
            trialEnd: subscription.trial_end
              ? new Date(subscription.trial_end * 1000)
              : null,
          },
          update: {
            priceId,
            stripeSubscriptionId: subscription.id,
            status: 'ACTIVE',
            currentPeriodStart,
            currentPeriodEnd,
            cancelAtPeriodEnd: false,
          },
        });
      }

      this.logger.log(
        `✅ Assinatura salva no banco: ${billingSubscription.id}`,
      );

      // Criar ou atualizar conta de billing
      const billingAccount = await this.prisma.billingAccount.upsert({
        where: { workspaceId },
        create: {
          workspaceId,
          status: 'ACTIVE',
        },
        update: {
          status: 'ACTIVE',
        },
      });

      this.logger.log(`✅ Conta de billing atualizada: ${billingAccount.id}`);

      // Reativar serviços se necessário
      await this.reactivateServices(workspaceId);
      this.logger.log(`✅ Serviços reativados para workspace: ${workspaceId}`);

      // 🔄 SINCRONIZAR MÉTODOS DE PAGAMENTO APÓS CHECKOUT COMPLETO
      try {
        await this.syncPaymentMethodsFromStripe(
          stripeCustomerId,
          workspaceId,
        );
        this.logger.log(`🔄 Métodos de pagamento sincronizados após checkout para workspace: ${workspaceId}`);
      } catch (syncError) {
        this.logger.warn(`⚠️ Erro ao sincronizar métodos de pagamento após checkout: ${syncError.message}`);
        // Não falhar o processamento principal por causa da sincronização
      }

      this.logger.log(
        `🎉 Webhook processado completamente para workspace: ${workspaceId}`,
      );
    } else {
      this.logger.log(
        `ℹ️ Modo não é assinatura (${session.mode}), pulando criação de registro`,
      );
    }
  }

  // 🆕 ASSINATURA CRIADA
  async handleSubscriptionCreated(subscription: Stripe.Subscription) {
    this.logger.log(`🆕 Nova assinatura criada: ${subscription.id}`);
    this.logger.log(`🔍 Customer ID: ${subscription.customer}`);

    try {
      const stripeCustomerId = subscription.customer as string;

      // Buscar workspace através dos metadados da assinatura
      const workspaceId = subscription.metadata?.workspaceId;
      if (!workspaceId) {
        this.logger.warn(
          `⚠️ Assinatura sem workspaceId nos metadados: ${subscription.id}`,
        );
        return;
      }

      // Buscar workspace para obter informações do usuário
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: workspaceId },
        include: { createdBy: true },
      });

      if (!workspace) {
        this.logger.warn(`⚠️ Workspace não encontrado: ${workspaceId}`);
        return;
      }

      // Verificar se o StripeCustomer já existe no banco (apenas referenciar)
      const existingCustomer = await this.prisma.stripeCustomer.findUnique({
        where: { stripeCustomerId },
      });

      if (!existingCustomer) {

        this.logger.warn(`⚠️ StripeCustomer não encontrado: ${stripeCustomerId} - deveria ter sido criado pelo checkout.session.completed`);
        // Não criar aqui - apenas logar o warning
        return;
      } else {
        this.logger.log(`✅ StripeCustomer encontrado: ${stripeCustomerId}`);

      }

      // Verificar se é uma conversão de plano gratuito para pago
      if (subscription.metadata?.workspaceId) {
        const existingSubscription =
          await this.prisma.billingSubscription.findUnique({
            where: { workspaceId: subscription.metadata.workspaceId },
            include: { price: { include: { product: true } } },
          });

        const metadata = existingSubscription?.metadata as any;
        if (metadata?.isFreePlan) {
          this.logger.log(
            `🔄 Detectada conversão de plano gratuito via webhook: ${workspaceId}`,
          );

          // Buscar o price ID correto
          const priceId = subscription.metadata?.priceId;
          if (priceId) {
            await this.convertFreeToPaidSubscription(
              subscription.metadata.workspaceId,
              subscription.customer as string,
              subscription.id,
              priceId,
            );
          }
        }
      }

      this.logger.log(
        `🎉 Webhook customer.subscription.created processado para workspace: ${workspaceId}`,
      );
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar customer.subscription.created: ${error.message}`,
      );
    }
  }

  // 📄 INVOICE CRIADO
  async handleInvoiceCreated(invoice: Stripe.Invoice) {
    this.logger.log(`📄 Invoice criado: ${invoice.id}`);

    try {
      // Verificar se invoice tem subscription
      const subscriptionId =
        typeof (invoice as any).subscription === 'string'
          ? (invoice as any).subscription
          : (invoice as any).subscription?.id;
      if (!subscriptionId) {
        this.logger.warn(`⚠️ Invoice sem assinatura: ${invoice.id}`);
        return;
      }

      // Buscar assinatura relacionada
      let subscription = await this.prisma.billingSubscription.findUnique({
        where: { stripeSubscriptionId: subscriptionId },
      });

      if (!subscription) {
        this.logger.warn(
          `⚠️ Assinatura não encontrada para invoice: ${subscriptionId}, aguardando criação...`,
        );

        // Aguardar um pouco e tentar novamente (pode ser um problema de timing)
        await new Promise((resolve) => setTimeout(resolve, 2000));

        subscription = await this.prisma.billingSubscription.findUnique({
          where: { stripeSubscriptionId: subscriptionId },
        });

        if (!subscription) {
          this.logger.warn(
            `⚠️ Assinatura ainda não encontrada após aguardar, pulando invoice: ${subscriptionId}`,
          );
          return;
        }

        this.logger.log(
          `✅ Assinatura encontrada após aguardar: ${subscription.id}`,
        );
      }

      // Criar invoice no banco
      await this.prisma.billingInvoice.upsert({
        where: { stripeInvoiceId: invoice.id },
        create: {
          subscriptionId: subscription.id,
          stripeInvoiceId: invoice.id,
          amountDue: invoice.amount_due || 0,
          amountPaid: invoice.amount_paid || 0,
          currency: invoice.currency?.toUpperCase() || 'USD',
          status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
          paymentStatus: this.mapPaymentStatus(invoice.status || 'DRAFT'),
          billingReason: invoice.billing_reason || null,
          invoicePdf: invoice.invoice_pdf || null,
          hostedInvoiceUrl: invoice.hosted_invoice_url || null,
          paymentIntent:
            typeof (invoice as any).payment_intent === 'string'
              ? (invoice as any).payment_intent
              : (invoice as any).payment_intent?.id || null,
          dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
          paidAt: invoice.status_transitions?.paid_at
            ? new Date(invoice.status_transitions.paid_at * 1000)
            : null,
          metadata: {
            stripeData: {
              number: invoice.number || null,
              customer:
                typeof invoice.customer === 'string'
                  ? invoice.customer
                  : invoice.customer?.id || null,
              subscription: subscriptionId,
              created: invoice.created,
            },
          } as any,
        },
        update: {
          amountDue: invoice.amount_due || 0,
          amountPaid: invoice.amount_paid || 0,
          status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
          paymentStatus: this.mapPaymentStatus(invoice.status || 'DRAFT'),
          billingReason: invoice.billing_reason || null,
          invoicePdf: invoice.invoice_pdf || null,
          hostedInvoiceUrl: invoice.hosted_invoice_url || null,
          paymentIntent:
            typeof (invoice as any).payment_intent === 'string'
              ? (invoice as any).payment_intent
              : (invoice as any).payment_intent?.id || null,
          dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
          paidAt: invoice.status_transitions?.paid_at
            ? new Date(invoice.status_transitions.paid_at * 1000)
            : null,
        },
      });

      this.logger.log(`✅ Invoice salvo no banco: ${invoice.id}`);
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar invoice criado: ${error.message}`,
      );
      throw error;
    }
  }

  // 📋 INVOICE FINALIZADO
  private async handleInvoiceFinalized(invoice: Stripe.Invoice) {
    this.logger.log(`📋 Invoice finalizado: ${invoice.id}`);

    try {
      // Atualizar invoice existente
      const existingInvoice = await this.prisma.billingInvoice.findUnique({
        where: { stripeInvoiceId: invoice.id },
      });

      if (existingInvoice) {
        await this.prisma.billingInvoice.update({
          where: { id: existingInvoice.id },
          data: {
            status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
            paymentStatus: this.mapPaymentStatus(invoice.status || 'DRAFT'),
            invoicePdf: invoice.invoice_pdf || null,
            hostedInvoiceUrl: invoice.hosted_invoice_url || null,
            dueDate: invoice.due_date
              ? new Date(invoice.due_date * 1000)
              : null,
          },
        });

        this.logger.log(`✅ Invoice finalizado atualizado: ${invoice.id}`);
      } else {
        // Se não existir, criar (fallback)
        await this.handleInvoiceCreated(invoice);
      }
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar invoice finalizado: ${error.message}`,
      );
      throw error;
    }
  }

  // 📝 INVOICE ATUALIZADO
  private async handleInvoiceUpdated(invoice: Stripe.Invoice) {
    this.logger.log(`📝 Invoice atualizado: ${invoice.id}`);

    try {
      // Atualizar invoice existente
      const existingInvoice = await this.prisma.billingInvoice.findUnique({
        where: { stripeInvoiceId: invoice.id },
      });

      if (existingInvoice) {
        await this.prisma.billingInvoice.update({
          where: { id: existingInvoice.id },
          data: {
            amountDue: invoice.amount_due || 0,
            amountPaid: invoice.amount_paid || 0,
            status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
            paymentStatus: this.mapPaymentStatus(invoice.status || 'DRAFT'),
            billingReason: invoice.billing_reason || null,
            invoicePdf: invoice.invoice_pdf || null,
            hostedInvoiceUrl: invoice.hosted_invoice_url || null,
            paymentIntent:
              typeof (invoice as any).payment_intent === 'string'
                ? (invoice as any).payment_intent
                : (invoice as any).payment_intent?.id || null,
            dueDate: invoice.due_date
              ? new Date(invoice.due_date * 1000)
              : null,
            paidAt: invoice.status_transitions?.paid_at
              ? new Date(invoice.status_transitions.paid_at * 1000)
              : null,
          },
        });

        this.logger.log(`✅ Invoice atualizado: ${invoice.id}`);
      } else {
        // Se não existir, criar (fallback)
        await this.handleInvoiceCreated(invoice);
      }
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar invoice atualizado: ${error.message}`,
      );
      throw error;
    }
  }

  // 💳 PAGAMENTO DE INVOICE SUCEDIDO
  async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
    this.logger.log(`💳 Pagamento de invoice bem-sucedido: ${invoice.id}`);

    try {
      // Verificar se invoice tem subscription
      const subscriptionId =
        typeof (invoice as any).subscription === 'string'
          ? (invoice as any).subscription
          : (invoice as any).subscription?.id;
      if (!subscriptionId) {
        this.logger.warn(`⚠️ Invoice sem assinatura: ${invoice.id}`);
        return;
      }

      // Buscar assinatura relacionada
      const subscription = await this.prisma.billingSubscription.findUnique({
        where: { stripeSubscriptionId: subscriptionId },
      });

      if (!subscription) {
        this.logger.warn(
          `⚠️ Assinatura não encontrada para invoice: ${subscriptionId}`,
        );
        return;
      }

      // Atualizar ou criar invoice
      const billingInvoice = await this.prisma.billingInvoice.upsert({
        where: { stripeInvoiceId: invoice.id },
        create: {
          subscriptionId: subscription.id,
          stripeInvoiceId: invoice.id,
          amountDue: invoice.amount_due || 0,
          amountPaid: invoice.amount_paid || 0,
          currency: invoice.currency?.toUpperCase() || 'USD',
          status: 'PAID',
          paymentStatus: 'SUCCEEDED',
          billingReason: invoice.billing_reason || null,
          invoicePdf: invoice.invoice_pdf || null,
          hostedInvoiceUrl: invoice.hosted_invoice_url || null,
          paymentIntent:
            typeof (invoice as any).payment_intent === 'string'
              ? (invoice as any).payment_intent
              : (invoice as any).payment_intent?.id || null,
          dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
          paidAt: new Date(),
          metadata: {
            stripeData: {
              number: invoice.number || null,
              customer:
                typeof invoice.customer === 'string'
                  ? invoice.customer
                  : invoice.customer?.id || null,
              subscription: subscriptionId,
              created: invoice.created,
            },
          } as any,
        },
        update: {
          amountPaid: invoice.amount_paid || 0,
          status: 'PAID',
          paymentStatus: 'SUCCEEDED',
          paidAt: new Date(),
          invoicePdf: invoice.invoice_pdf || null,
          hostedInvoiceUrl: invoice.hosted_invoice_url || null,
        },
      });

      // Atualizar status do serviço
      await this.prisma.serviceStatus.upsert({
        where: { workspaceId: subscription.workspaceId },
        create: {
          workspaceId: subscription.workspaceId,
          subscriptionStatus: 'ACTIVE',
          billingStatus: 'ACTIVE',
          isSuspended: false,
          lastPaymentDate: new Date(),
        },
        update: {
          subscriptionStatus: 'ACTIVE',
          billingStatus: 'ACTIVE',
          isSuspended: false,
          suspendedAt: null,
          suspendedReason: null,
          lastPaymentDate: new Date(),
        },
      });

      // 🔄 SINCRONIZAR MÉTODOS DE PAGAMENTO APÓS PAGAMENTO BEM-SUCEDIDO
      try {
        if (subscription.stripeCustomerId) {
          const customer = await this.prisma.stripeCustomer.findUnique({
            where: { stripeCustomerId: subscription.stripeCustomerId },
          });
          
          if (customer) {
            await this.syncPaymentMethodsFromStripe(
              customer.stripeCustomerId,
              subscription.workspaceId,
            );
            this.logger.log(`🔄 Métodos de pagamento sincronizados para workspace: ${subscription.workspaceId}`);
          }
        }
      } catch (syncError) {
        this.logger.warn(`⚠️ Erro ao sincronizar métodos de pagamento: ${syncError.message}`);
        // Não falhar o processamento principal por causa da sincronização
      }

      this.logger.log(`✅ Pagamento de invoice processado: ${invoice.id}`);
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar pagamento de invoice: ${error.message}`,
      );
      throw error;
    }
  }

  // ❌ PAGAMENTO DE INVOICE FALHOU
  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
    this.logger.log(`❌ Pagamento de invoice falhou: ${invoice.id}`);

    try {
      // Verificar se invoice tem subscription
      const subscriptionId =
        typeof (invoice as any).subscription === 'string'
          ? (invoice as any).subscription
          : (invoice as any).subscription?.id;
      if (!subscriptionId) {
        this.logger.warn(`⚠️ Invoice sem assinatura: ${invoice.id}`);
        return;
      }

      // Buscar assinatura relacionada
      const subscription = await this.prisma.billingSubscription.findUnique({
        where: { stripeSubscriptionId: subscriptionId },
      });

      if (!subscription) {
        this.logger.warn(
          `⚠️ Assinatura não encontrada para invoice: ${subscriptionId}`,
        );
        return;
      }

      // Atualizar invoice
      const existingInvoice = await this.prisma.billingInvoice.findUnique({
        where: { stripeInvoiceId: invoice.id },
      });

      if (existingInvoice) {
        await this.prisma.billingInvoice.update({
          where: { id: existingInvoice.id },
          data: {
            status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
            paymentStatus: 'FAILED',
          },
        });
      }

      // Criar alerta de billing
      await this.prisma.billingAlert.create({
        data: {
          workspaceId: subscription.workspaceId,
          type: 'PAYMENT_FAILED',
          title: 'Falha no Pagamento',
          message: `O pagamento da fatura ${invoice.number || invoice.id} falhou. Verifique seu método de pagamento.`,
          severity: 'CRITICAL',
          isResolved: false,
          metadata: {
            invoiceId: invoice.id,
            amount: invoice.amount_due,
            currency: invoice.currency,
          },
        },
      });

      this.logger.log(
        `⚠️ Alerta de pagamento falhou criado para workspace: ${subscription.workspaceId}`,
      );
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar falha de pagamento: ${error.message}`,
      );
      throw error;
    }
  }

  private async handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    this.logger.log('🔄 Assinatura atualizada');
    this.logger.log(`🔍 Subscription ID: ${subscription.id}`);
    this.logger.log(`🔍 Status: ${subscription.status}`);
    this.logger.log(`🔍 Items count: ${subscription.items.data.length}`);

    const billingSubscription =
      await this.prisma.billingSubscription.findUnique({
        where: { stripeSubscriptionId: subscription.id },
        include: {
          price: {
            include: {
              product: true,
            },
          },
          workspace: true,
        },
      });

    if (billingSubscription) {
      // Obter o primeiro item da assinatura (assumindo uma única subscription item)
      const subscriptionItem = subscription.items.data[0];
      const stripePriceId = subscriptionItem.price.id;

      this.logger.log(`💰 Preço atual no Stripe: ${stripePriceId}`);
      this.logger.log(
        `💰 Preço atual no banco: ${billingSubscription.price.stripePriceId}`,
      );

      // Verificar se o preço mudou
      let newPriceId = billingSubscription.priceId;
      let priceChanged = false;
      let newPrice: any = null;

      if (billingSubscription.price.stripePriceId !== stripePriceId) {
        this.logger.log('🔄 Preço mudou! Buscando novo preço...');
        priceChanged = true;

        // Buscar o novo preço no banco
        newPrice = await this.prisma.price.findFirst({
          where: { stripePriceId },
          include: { product: true },
        });

        if (newPrice) {
          this.logger.log(
            `✅ Novo preço encontrado: ${newPrice.product.name} (${newPrice.stripePriceId})`,
          );
          this.logger.log(
            `📈 Mudança de plano: ${billingSubscription.price.product.name} → ${newPrice.product.name}`,
          );

          // O Stripe já gerencia quando aplicar as mudanças
          // Determinar se � upgrade ou downgrade
          // Para downgrades: aplica no final do período
          newPriceId = newPrice.id;
        } else {
          this.logger.warn(`⚠️ Preço ${stripePriceId} não encontrado no banco`);

          // Se não encontrarmos o preço no banco, vamos tentar criar
          try {
            const stripePrice = await this.stripe.prices.retrieve(
              stripePriceId,
              {
                expand: ['product'],
              },
            );

            this.logger.log(
              `🔍 Preço obtido do Stripe: ${stripePrice.id} - Produto: ${(stripePrice.product as any).name}`,
            );

            // Criar ou encontrar produto
            let product = await this.prisma.product.findFirst({
              where: { stripeProductId: (stripePrice.product as any).id },
            });

            if (!product) {
              // Criar produto
              product = await this.prisma.product.create({
                data: {
                  name: (stripePrice.product as any).name,
                  slug: (stripePrice.product as any).name
                    .toLowerCase()
                    .replace(/\s+/g, '-'),
                  description:
                    (stripePrice.product as any).description ||
                    `Plano ${(stripePrice.product as any).name}`,
                  stripeProductId: (stripePrice.product as any).id,
                  active: (stripePrice.product as any).active,
                  limits: {}, // Definir limites padrão se necessário
                },
              });

              this.logger.log(
                `✅ Produto criado: ${product.name} (${product.id})`,
              );
            }

            // Criar preço
            const newPrice = await this.prisma.price.create({
              data: {
                productId: product.id,
                stripePriceId: stripePrice.id,
                unitAmount: stripePrice.unit_amount || 0,
                unitAmountDecimal: (stripePrice.unit_amount || 0).toString(),
                currency: stripePrice.currency.toUpperCase(),
                type:
                  stripePrice.type === 'recurring' ? 'RECURRING' : 'ONE_TIME',
                recurring: stripePrice.recurring
                  ? ({
                      interval: stripePrice.recurring.interval,
                      interval_count: stripePrice.recurring.interval_count,
                      trial_period_days:
                        stripePrice.recurring.trial_period_days,
                    } as any)
                  : null,
                active: stripePrice.active,
              },
            });

            newPriceId = newPrice.id;
            this.logger.log(`✅ Preço criado automaticamente: ${newPrice.id}`);
          } catch (createError) {
            this.logger.error(
              `❌ Erro ao criar preço automaticamente: ${createError.message}`,
            );
          }
        }
      }

      // 🚀 APLICAR MUDANÇAS IMEDIATAMENTE (UPGRADE OU DOWNGRADE)
      let changeType: string | null = null;
      let isUpgrade = false;
      let isDowngrade = false;

      if (priceChanged && newPrice) {
        // Determinar se é upgrade ou downgrade comparando valores
        const currentPrice = billingSubscription.price.unitAmount || 0;
        const newPriceAmount = newPrice.unitAmount || 0;
        isUpgrade = newPriceAmount > currentPrice;
        isDowngrade = newPriceAmount < currentPrice;
        changeType = isUpgrade
          ? 'UPGRADE'
          : isDowngrade
            ? 'DOWNGRADE'
            : 'SAME_PRICE';

        this.logger.log(
          `💰 Análise de preços: Atual: ${currentPrice} → Novo: ${newPriceAmount}`,
        );
        this.logger.log(`📈 Tipo de mudança: ${changeType}`);

        // ✅ VERIFICAR SE A MUDANÇA JÁ FOI APLICADA PELO STRIPE
        // Se o preço já mudou no Stripe, não aplicar novamente
        if (billingSubscription.price.stripePriceId === stripePriceId) {
          this.logger.log(
            '✅ Mudança já aplicada pelo Stripe - pulando aplicação duplicada',
          );
          this.logger.log(
            `🔍 Preço atual no banco: ${billingSubscription.price.stripePriceId}`,
          );
          this.logger.log(`🔍 Preço atual no Stripe: ${stripePriceId}`);
          return;
        }

        this.logger.log('🔄 Aplicando mudança de plano...');

        if (isUpgrade) {
          // 🔄 APLICAR UPGRADE IMEDIATAMENTE NO STRIPE (com prorata)
          try {
            if (subscription.id && this.stripe) {
              await this.stripe.subscriptions.update(subscription.id, {
                items: [
                  {
                    id: subscriptionItem.id,
                    price: stripePriceId,
                  },
                ],
                proration_behavior: 'create_prorations', // Calcular prorata para upgrade
                billing_cycle_anchor: 'now', // Aplicar imediatamente
              });

              this.logger.log(
                `✅ UPGRADE aplicado imediatamente no Stripe: ${subscription.id}`,
              );
            }
          } catch (stripeError) {
            this.logger.error(
              `❌ Erro ao aplicar upgrade no Stripe: ${stripeError.message}`,
            );
          }
        } else if (isDowngrade) {
          // 📅 AGENDAR DOWNGRADE PARA O FINAL DO PERÍODO ATUAL
          try {
            if (subscription.id && this.stripe) {
              // Para downgrades, usar proration_behavior: 'none' para aplicar no próximo ciclo
              // O Stripe automaticamente agenda para o final do período atual
              await this.stripe.subscriptions.update(subscription.id, {
                items: [
                  {
                    id: subscriptionItem.id,
                    price: stripePriceId,
                  },
                ],
                proration_behavior: 'none', // Sem prorata, muda no próximo ciclo
                // Não precisamos especificar billing_cycle_anchor - o Stripe faz automaticamente
              });

              this.logger.log(
                `📅 DOWNGRADE agendado para o próximo ciclo: ${subscription.id}`,
              );
              this.logger.log(
                `📅 O Stripe automaticamente aplicará no final do período atual`,
              );
            }
          } catch (stripeError) {
            this.logger.error(
              `❌ Erro ao agendar downgrade no Stripe: ${stripeError.message}`,
            );
          }
        }
      }

      // Atualizar a assinatura no banco de dados
      const updatedSubscription = await this.prisma.billingSubscription.update({
        where: { id: billingSubscription.id },
        data: {
          priceId: newPriceId,
          status: this.mapStripeSubscriptionStatus(subscription.status),
          currentPeriodStart: new Date(
            (subscription as any).current_period_start * 1000,
          ),
          currentPeriodEnd: new Date(
            (subscription as any).current_period_end * 1000,
          ),
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
          metadata: {
            ...(billingSubscription.metadata as Record<string, any>),
            lastWebhookUpdate: new Date().toISOString(),
            stripeSubscriptionStatus: subscription.status,
            priceChanged: priceChanged,
            previousPriceId: priceChanged
              ? billingSubscription.priceId
              : undefined,
            changeType: changeType,
            appliedAt: priceChanged ? new Date().toISOString() : undefined,
            prorationApplied: priceChanged && isUpgrade, // Apenas upgrades têm prorata
            downgradeScheduled: priceChanged && isDowngrade, // Downgrades são agendados
          },
        },
      });

      // 🎯 REATIVAR SERVIÇOS E CRIAR ALERTAS PARA MUDANÇAS DE PLANO
      if (priceChanged && (isUpgrade || isDowngrade)) {
        if (isUpgrade) {
          // 🎯 REATIVAR SERVIÇOS IMEDIATAMENTE PARA UPGRADES
          await this.reactivateServices(billingSubscription.workspaceId);

          // 📢 CRIAR ALERTA SOBRE O UPGRADE IMEDIATO
          await this.prisma.billingAlert.create({
            data: {
              workspaceId: billingSubscription.workspaceId,
              type: 'PAYMENT_SUCCEEDED' as any,
              title: 'Plano Atualizado',
              message:
                'Seu plano foi atualizado com sucesso. As novas funcionalidades já estão disponíveis.',
              severity: 'INFO',
              isResolved: false,
              metadata: {
                previousPrice: billingSubscription.price.stripePriceId,
                newPrice: stripePriceId,
                subscriptionId: subscription.id,
                changeType: 'UPGRADE',
                appliedAt: new Date().toISOString(),
                prorationApplied: true,
                immediateEffect: true,
              },
            },
          });

          this.logger.log(
            `🎉 UPGRADE aplicado IMEDIATAMENTE para workspace: ${billingSubscription.workspaceId}`,
          );
        } else if (isDowngrade) {
          // 📅 PARA DOWNGRADES, NÃO REATIVAR SERVIÇOS IMEDIATAMENTE
          // Os serviços continuarão com o plano atual até o final do período

          // 📢 CRIAR ALERTA SOBRE O DOWNGRADE AGENDADO
          const currentPeriodEnd = new Date(
            (subscription as any).current_period_end * 1000,
          );

          await this.prisma.billingAlert.create({
            data: {
              workspaceId: billingSubscription.workspaceId,
              type: 'SUBSCRIPTION_DOWNGRADE_SCHEDULED' as any,
              title: 'Downgrade Agendado',
              message: `Seu plano será alterado para ${newPrice.product.name} em ${currentPeriodEnd.toLocaleDateString('pt-BR')}. Até lá, você continuará com o plano atual.`,
              severity: 'INFO',
              isResolved: false,
              metadata: {
                previousPrice: billingSubscription.price.stripePriceId,
                newPrice: stripePriceId,
                subscriptionId: subscription.id,
                changeType: 'DOWNGRADE',
                scheduledAt: new Date().toISOString(),
                effectiveDate: currentPeriodEnd.toISOString(),
                immediateEffect: false,
                currentPlanName: billingSubscription.price.product.name,
                newPlanName: newPrice.product.name,
              },
            },
          });

          this.logger.log(
            `📅 DOWNGRADE agendado para ${currentPeriodEnd.toISOString()} - workspace: ${billingSubscription.workspaceId}`,
          );
        }
      }

      // 🔍 VERIFICAR SE É UM DOWNGRADE AGENDADO SENDO EFETIVADO
      if (priceChanged && isDowngrade) {
        // Verificar se o preço mudou no Stripe, significa que o downgrade foi efetivado
        if (billingSubscription.price.stripePriceId !== stripePriceId) {
          this.logger.log('📅 Downgrade agendado sendo efetivado...');
          await this.handleSubscriptionDowngradeEffective(subscription);
        }
      }

      // Garantir que os serviços estão ativos se a assinatura está ativa
      if (subscription.status === 'active') {
        await this.reactivateServices(billingSubscription.workspaceId);
      }

      // 🔄 SINCRONIZAR MÉTODOS DE PAGAMENTO APÓS ATUALIZAÇÃO DE PLANO
      try {
        const customer = await this.prisma.stripeCustomer.findUnique({
          where: { stripeCustomerId: subscription.customer as string },
        });
        
        if (customer) {
          await this.syncPaymentMethodsFromStripe(
            customer.stripeCustomerId,
            billingSubscription.workspaceId,
          );
          this.logger.log(`🔄 Métodos de pagamento sincronizados após atualização de plano para workspace: ${billingSubscription.workspaceId}`);
        }
      } catch (syncError) {
        this.logger.warn(`⚠️ Erro ao sincronizar métodos de pagamento após atualização de plano: ${syncError.message}`);
        // Não falhar o processamento principal por causa da sincronização
      }

      this.logger.log('✅ Assinatura atualizada com sucesso');
    } else {
      this.logger.warn(
        `⚠️ Assinatura ${subscription.id} não encontrada no banco`,
      );

      // Tentar criar a assinatura se ela não existir (pode ter sido criada fora do sistema)
      try {
        this.logger.log('🔍 Tentando criar assinatura ausente...');

        // Buscar workspace pela metadata da assinatura
        const workspaceId = subscription.metadata?.workspaceId;

        if (workspaceId) {
          const workspace = await this.prisma.workspace.findUnique({
            where: { id: workspaceId },
          });

          if (workspace) {
            // Obter preço da assinatura
            const subscriptionItem = subscription.items.data[0];
            const stripePriceId = subscriptionItem.price.id;

            let price = await this.prisma.price.findFirst({
              where: { stripePriceId },
            });

            if (price) {
              // Criar assinatura
              await this.prisma.billingSubscription.create({
                data: {
                  workspaceId,
                  priceId: price.id,
                  stripeSubscriptionId: subscription.id,
                  stripeCustomerId: subscription.customer as string,
                  status: this.mapStripeSubscriptionStatus(subscription.status),
                  currentPeriodStart: new Date(
                    (subscription as any).current_period_start * 1000,
                  ),
                  currentPeriodEnd: new Date(
                    (subscription as any).current_period_end * 1000,
                  ),
                  cancelAtPeriodEnd: subscription.cancel_at_period_end,
                  trialStart: subscription.trial_start
                    ? new Date(subscription.trial_start * 1000)
                    : null,
                  trialEnd: subscription.trial_end
                    ? new Date(subscription.trial_end * 1000)
                    : null,
                  metadata: {
                    createdFromWebhook: true,
                    createdAt: new Date().toISOString(),
                  },
                },
              });

              this.logger.log(
                `✅ Assinatura criada automaticamente para workspace: ${workspaceId}`,
              );
            }
          }
        }
      } catch (createError) {
        this.logger.error(
          `❌ Erro ao criar assinatura ausente: ${createError.message}`,
        );
      }
    }
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    this.logger.log('🗑️ Assinatura deletada - movendo para plano FREE');
    this.logger.log(`🔍 Subscription ID: ${subscription.id}`);
    this.logger.log(
      `🔍 Cancel at period end: ${subscription.cancel_at_period_end}`,
    );

    const billingSubscription =
      await this.prisma.billingSubscription.findUnique({
        where: { stripeSubscriptionId: subscription.id },
        include: { workspace: true },
      });

    if (billingSubscription) {
      // 🆓 BUSCAR PLANO FREE (produto com preço zero)
      const freePrice = await this.prisma.price.findFirst({
        where: {
          unitAmount: 0,
          active: true,
        },
        include: { product: true },
      });

      if (!freePrice) {
        this.logger.error(
          '❌ Plano FREE não encontrado no sistema - suspendo serviços como fallback',
        );
        // Fallback: suspender serviços se plano FREE não existir
        await this.prisma.serviceStatus.update({
          where: { workspaceId: billingSubscription.workspaceId },
          data: {
            isSuspended: true,
            suspendedAt: new Date(),
            suspendedReason: 'Assinatura cancelada - plano FREE não encontrado',
          },
        });
        return;
      }

      // 🔄 MIGRAR PARA PLANO FREE
      await this.prisma.billingSubscription.update({
        where: { id: billingSubscription.id },
        data: {
          priceId: freePrice.id,
          status: 'ACTIVE', // Manter ativo com plano FREE
          canceledAt: new Date(),
          metadata: {
            ...(billingSubscription.metadata as Record<string, any>),
            migratedToFree: true,
            migrationDate: new Date().toISOString(),
            previousPlan: billingSubscription.priceId,
            migrationReason: 'Cancelamento - migração para plano gratuito',
          },
        },
      });

      // 🎯 ATUALIZAR STATUS DOS SERVIÇOS
      await this.prisma.serviceStatus.update({
        where: { workspaceId: billingSubscription.workspaceId },
        data: {
          isSuspended: false, // Não suspender - plano FREE ativo
          subscriptionStatus: 'ACTIVE',
          billingStatus: 'ACTIVE',
          metadata: {
            currentPlan: 'FREE',
            migratedFrom: billingSubscription.priceId,
            migrationDate: new Date().toISOString(),
          },
        },
      });

      // 📢 CRIAR ALERTA DE MIGRAÇÃO
      await this.prisma.billingAlert.create({
        data: {
          workspaceId: billingSubscription.workspaceId,
          type: 'SUBSCRIPTION_MIGRATED' as any,
          title: 'Migrado para Plano Gratuito',
          message:
            'Sua assinatura foi cancelada e você foi migrado para o plano gratuito. Algumas funcionalidades podem ter limitações.',
          severity: 'INFO',
          isResolved: false,
          metadata: {
            previousPlan: billingSubscription.priceId,
            newPlan: 'FREE',
            migrationDate: new Date().toISOString(),
          },
        },
      });

      this.logger.log(
        `✅ Cliente migrado para plano FREE: ${billingSubscription.workspaceId}`,
      );
    } else {
      this.logger.warn(
        `⚠️ Assinatura ${subscription.id} não encontrada no banco`,
      );
    }
  }

  private mapStripeSubscriptionStatus(stripeStatus: string): any {
    const statusMap: Record<string, any> = {
      active: 'ACTIVE',
      canceled: 'CANCELED',
      incomplete: 'INCOMPLETE',
      incomplete_expired: 'INCOMPLETE_EXPIRED',
      past_due: 'PAST_DUE',
      trialing: 'TRIALING',
      unpaid: 'UNPAID',
    };

    return statusMap[stripeStatus] || 'ACTIVE';
  }

  // 📅 CANCELAMENTO AGENDADO PARA FINAL DO PERÍODO
  private async handleSubscriptionCancellationScheduled(
    subscription: Stripe.Subscription,
  ) {
    this.logger.log('📅 Cancelamento agendado para final do período');
    this.logger.log(`🔍 Subscription ID: ${subscription.id}`);
    this.logger.log(
      `🔍 Data de cancelamento: ${new Date((subscription as any).current_period_end * 1000).toISOString()}`,
    );
    this.logger.log(
      `🔍 cancel_at_period_end: ${subscription.cancel_at_period_end}`,
    );

    const billingSubscription =
      await this.prisma.billingSubscription.findUnique({
        where: { stripeSubscriptionId: subscription.id },
        include: { workspace: true },
      });

    if (billingSubscription) {
      // 🔄 ATUALIZAR ASSINATURA NO BANCO COM cancelAtPeriodEnd = true
      await this.prisma.billingSubscription.update({
        where: { id: billingSubscription.id },
        data: {
          cancelAtPeriodEnd: true,
          canceledAt: new Date(),
          metadata: {
            ...(billingSubscription.metadata as Record<string, any>),
            webhookCancellation: true,
            webhookDate: new Date().toISOString(),
            webhookReason: 'Cancelamento via portal do cliente',
          },
        },
      });

      this.logger.log(
        `✅ Assinatura atualizada no banco: cancelAtPeriodEnd = true`,
      );

      // 📅 CALCULAR DATA DO CANCELAMENTO
      const cancellationDate = new Date(
        (subscription as any).current_period_end * 1000,
      );

      // 📊 CALCULAR SALDO DISPONÍVEL
      const availableBalance = await this.calculateAvailableBalance(
        subscription.customer as string,
      );

      // 📢 CRIAR ALERTA DE CANCELAMENTO AGENDADO
      await this.prisma.billingAlert.create({
        data: {
          workspaceId: billingSubscription.workspaceId,
          type: 'SUBSCRIPTION_CANCELLATION_SCHEDULED' as any,
          title: 'Cancelamento Agendado',
          message: `Sua assinatura será cancelada em ${cancellationDate.toLocaleDateString('pt-BR')}. Após essa data, você será migrado para o plano gratuito.`,
          severity: 'INFO',
          isResolved: false,
          metadata: {
            subscriptionId: subscription.id,
            scheduledCancellationDate: cancellationDate.toISOString(),
            availableBalance: availableBalance,
            willMigrateToFree: true,
            currentPlan: billingSubscription.priceId,
          },
        },
      });

      this.logger.log(
        `📅 Cancelamento agendado para ${cancellationDate.toISOString()}`,
      );
      this.logger.log(`💰 Saldo disponível: ${availableBalance}`);
    } else {
      this.logger.warn(
        `⚠️ Assinatura ${subscription.id} não encontrada no banco para cancelamento agendado`,
      );
    }
  }

  // 📅 DOWNGRADE AGENDADO EFETIVADO NO FINAL DO PERÍODO
  private async handleSubscriptionDowngradeEffective(
    subscription: Stripe.Subscription,
  ) {
    this.logger.log('📅 Downgrade agendado efetivado no final do período');
    this.logger.log(`🔍 Subscription ID: ${subscription.id}`);

    const billingSubscription =
      await this.prisma.billingSubscription.findUnique({
        where: { stripeSubscriptionId: subscription.id },
        include: {
          workspace: true,
          price: {
            include: { product: true },
          },
        },
      });

    if (billingSubscription) {
      // Obter o novo preço da assinatura
      const subscriptionItem = subscription.items.data[0];
      const newStripePriceId = subscriptionItem.price.id;

      // Buscar o novo preço no banco
      const newPrice = await this.prisma.price.findFirst({
        where: { stripePriceId: newStripePriceId },
        include: { product: true },
      });

      if (newPrice) {
        // Atualizar a assinatura com o novo preço
        await this.prisma.billingSubscription.update({
          where: { id: billingSubscription.id },
          data: {
            priceId: newPrice.id,
            status: this.mapStripeSubscriptionStatus(subscription.status),
            currentPeriodStart: new Date(
              (subscription as any).current_period_start * 1000,
            ),
            currentPeriodEnd: new Date(
              (subscription as any).current_period_end * 1000,
            ),
            cancelAtPeriodEnd: false, // Downgrade foi efetivado
            metadata: {
              ...(billingSubscription.metadata as Record<string, any>),
              downgradeEffectiveAt: new Date().toISOString(),
              previousPriceId: billingSubscription.priceId,
              newPriceId: newPrice.id,
              previousPlanName: billingSubscription.price.product.name,
              newPlanName: newPrice.product.name,
            },
          },
        });

        // Atualizar status dos serviços para refletir o novo plano
        await this.prisma.serviceStatus.update({
          where: { workspaceId: billingSubscription.workspaceId },
          data: {
            subscriptionStatus: 'ACTIVE',
            billingStatus: 'ACTIVE',
            isSuspended: false,
            metadata: {
              currentPlan: newPrice.product.name,
              planChangedAt: new Date().toISOString(),
              previousPlan: billingSubscription.price.product.name,
            },
          },
        });

        // Criar alerta sobre o downgrade efetivado
        await this.prisma.billingAlert.create({
          data: {
            workspaceId: billingSubscription.workspaceId,
            type: 'SUBSCRIPTION_DOWNGRADE_EFFECTIVE' as any,
            title: 'Downgrade Efetivado',
            message: `Seu plano foi alterado para ${newPrice.product.name}. As funcionalidades foram ajustadas conforme o novo plano.`,
            severity: 'INFO',
            isResolved: false,
            metadata: {
              previousPlan: billingSubscription.price.product.name,
              newPlan: newPrice.product.name,
              effectiveAt: new Date().toISOString(),
              subscriptionId: subscription.id,
            },
          },
        });

        this.logger.log(
          `✅ Downgrade efetivado para ${newPrice.product.name} - workspace: ${billingSubscription.workspaceId}`,
        );
      } else {
        this.logger.warn(
          `⚠️ Novo preço ${newStripePriceId} não encontrado no banco`,
        );
      }
    } else {
      this.logger.warn(
        `⚠️ Assinatura ${subscription.id} não encontrada no banco para downgrade efetivado`,
      );
    }
  }

  // 💰 CALCULAR SALDO DISPONÍVEL DO CLIENTE
  private async calculateAvailableBalance(customerId: string): Promise<number> {
    try {
      if (!this.stripe) {
        this.logger.warn(
          '⚠️ Stripe não configurado - não é possível calcular saldo',
        );
        return 0;
      }

      const customer = await this.stripe.customers.retrieve(customerId);
      const balance = (customer as any).balance || 0;

      this.logger.log(
        `💰 Saldo calculado para customer ${customerId}: ${balance}`,
      );
      return balance;
    } catch (error) {
      this.logger.error(`❌ Erro ao calcular saldo: ${error.message}`);
      return 0;
    }
  }

  // 📄 INVOICE PAGO
  private async handleInvoicePaid(invoice: Stripe.Invoice) {
    this.logger.log(`📄 Invoice pago: ${invoice.id}`);
    // Redirecionar para o handler existente
    await this.handleInvoicePaymentSucceeded(invoice);
  }

  // 💳 INVOICE PAYMENT PAID (evento principal que estava faltando)
  private async handleInvoicePaymentPaid(paymentData: any) {
    this.logger.log(`💳 Invoice payment paid: ${paymentData.id}`);

    try {
      // Este evento contém informações sobre o pagamento da invoice
      // Vamos buscar a invoice relacionada e processar
      if (paymentData.invoice) {
        const invoiceId =
          typeof paymentData.invoice === 'string'
            ? paymentData.invoice
            : paymentData.invoice.id;

        // Buscar a invoice no Stripe para obter dados completos
        if (this.stripe && invoiceId) {
          const invoice = await this.stripe.invoices.retrieve(invoiceId);
          await this.handleInvoicePaymentSucceeded(invoice);
        }
      } else {
        this.logger.warn(
          `⚠️ Evento invoice_payment.paid sem invoice associada`,
        );
      }
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar invoice_payment.paid: ${error.message}`,
      );
    }
  }

  // ⚡ CHARGE SUCCEEDED
  private async handleChargeSucceeded(charge: any) {
    this.logger.log(`⚡ Charge bem-sucedido: ${charge.id}`);

    try {
      // Se o charge está relacionado a uma invoice, processar a invoice
      if (charge.invoice) {
        const invoiceId =
          typeof charge.invoice === 'string'
            ? charge.invoice
            : charge.invoice.id;

        if (this.stripe && invoiceId) {
          const invoice = await this.stripe.invoices.retrieve(invoiceId);
          await this.handleInvoicePaymentSucceeded(invoice);
        }
      }

      // Log para auditoria
      this.logger.log(
        `✅ Charge processado: ${charge.id} - Valor: ${charge.amount / 100} ${charge.currency.toUpperCase()}`,
      );
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar charge.succeeded: ${error.message}`,
      );
    }
  }

  // 🎯 PAYMENT INTENT SUCCEEDED
  private async handlePaymentIntentSucceeded(paymentIntent: any) {
    this.logger.log(`🎯 Payment Intent bem-sucedido: ${paymentIntent.id}`);

    try {
      // Se o payment intent está relacionado a uma invoice, processar
      if (paymentIntent.invoice) {
        const invoiceId =
          typeof paymentIntent.invoice === 'string'
            ? paymentIntent.invoice
            : paymentIntent.invoice.id;

        if (this.stripe && invoiceId) {
          const invoice = await this.stripe.invoices.retrieve(invoiceId);
          await this.handleInvoicePaymentSucceeded(invoice);
        }
      }

      this.logger.log(`✅ Payment Intent processado: ${paymentIntent.id}`);
    } catch (error) {
      this.logger.error(
        `❌ Erro ao processar payment_intent.succeeded: ${error.message}`,
      );
    }
  }

  // 📝 PAYMENT INTENT CREATED
  private async handlePaymentIntentCreated(paymentIntent: any) {
    this.logger.log(`📝 Payment Intent criado: ${paymentIntent.id}`);

    // Para payment_intent.created, apenas logamos para auditoria
    // Não há ação específica necessária neste momento
    this.logger.log(
      `ℹ️ Payment Intent criado para valor: ${paymentIntent.amount / 100} ${paymentIntent.currency.toUpperCase()}`,
    );
  }

  // 📋 INVOICE ITEM CREATED
  private async handleInvoiceItemCreated(invoiceItem: any) {
    this.logger.log(`📋 Invoice item criado: ${invoiceItem.id}`);

    // Para invoiceitem.created, apenas logamos para auditoria
    // Estes items serão processados quando a invoice for finalizada
    this.logger.log(
      `ℹ️ Item adicionado à invoice: ${invoiceItem.amount / 100} ${invoiceItem.currency.toUpperCase()}`,
    );
  }

  // 📋 OBTER PLANOS
  async getPlans(workspaceId?: string) {
    this.logger.log('📋 Obtendo planos...');

    try {
      // Se workspaceId foi fornecido, retornar apenas o plano da assinatura atual
      if (workspaceId) {
        this.logger.log(
          `📋 Buscando plano da assinatura do workspace: ${workspaceId}`,
        );

        const subscription = await this.prisma.billingSubscription.findUnique({
          where: { workspaceId },
          include: {
            price: {
              include: {
                product: {
                  include: {
                    prices: {
                      where: { active: true },
                      orderBy: { unitAmount: 'asc' },
                    },
                    addons: {
                      where: { isActive: true },
                    },
                  },
                },
              },
            },
          },
        });

        if (!subscription) {
          throw new Error('Nenhuma assinatura encontrada para este workspace');
        }

        // Retornar apenas o produto da assinatura atual
        const currentProduct = subscription.price.product;

        return [currentProduct]; // Retornar como array para manter compatibilidade
      }

      // Se não foi fornecido workspaceId, retornar todos os planos disponíveis
      this.logger.log('📋 Listando todos os planos disponíveis...');

      const products = await this.prisma.product.findMany({
        where: { active: true },
        include: {
          prices: {
            where: { active: true },
            orderBy: { unitAmount: 'asc' },
          },
          addons: {
            where: { isActive: true },
          },
        },
      });

      return products;
    } catch (error) {
      this.logger.error(`❌ Erro ao listar planos: ${error.message}`);
      throw error;
    }
  }

  // 💳 OBTER DADOS COMPLETOS DE BILLING DO WORKSPACE
  async getWorkspaceBillingData(workspaceId: string) {
    this.logger.log(
      `💳 Obtendo dados completos de billing do workspace: ${workspaceId}`,
    );

    try {
      // Buscar assinatura com todos os dados relacionados
      const subscription = await this.prisma.billingSubscription.findUnique({
        where: { workspaceId },
        include: {
          price: {
            include: {
              product: true,
            },
          },
          addons: {
            include: {
              addon: true,
            },
          },
          invoices: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          billingAccount: true,
        },
      });

      this.logger.log(
        `🔍 Assinatura encontrada:`,
        subscription
          ? {
              id: subscription.id,
              priceId: subscription.priceId,
              productName: subscription.price?.product?.name,
              status: subscription.status,
              stripeSubscriptionId: subscription.stripeSubscriptionId,
            }
          : 'Nenhuma assinatura encontrada',
      );

      // Buscar alertas de billing
      const alerts = await this.prisma.billingAlert.findMany({
        where: {
          workspaceId,
          isResolved: false,
        },
        orderBy: { createdAt: 'desc' },
      });

      // Calcular uso atual baseado nos dados do workspace
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: workspaceId },
        include: {
          _count: {
            select: {
              agents: true,
              credentials: true,
              contacts: true,
              squads: true,
              flows: true,
              projects: true,
            },
          },
        },
      });

      // Buscar agentes separadamente para evitar problemas de tipo
      const agentsWithSquads = await this.prisma.agent.findMany({
        where: {
          workspaceId,
          squadId: { not: null },
        },
        select: { squadId: true },
      });

      // Buscar credenciais separadamente
      const credentials = await this.prisma.credential.findMany({
        where: { workspaceId },
        select: { app: true },
      });

      // Calcular agentes por squad (média ou máximo)
      const squadAgentCounts: Record<string, number> = {};
      agentsWithSquads.forEach((agent) => {
        if (agent.squadId) {
          squadAgentCounts[agent.squadId] =
            (squadAgentCounts[agent.squadId] || 0) + 1;
        }
      });
      const maxAgentsPerSquad =
        Object.keys(squadAgentCounts).length > 0
          ? Math.max(...Object.values(squadAgentCounts))
          : 0;

      // Calcular integrações por tipo
      const whatsappWebCount = credentials.filter(
        (i) => i.app?.slug === 'WHATSAPP_WEB',
      ).length;
      const whatsappAPICount = credentials.filter(
        (i) => i.app?.slug === 'whatsapp-api',
      ).length;
      const webchatCount = credentials.filter(
        (i) => i.app?.slug === 'webchat',
      ).length;

      // Calcular conversas mensais (aproximação baseada em contatos ativos no mês atual)
      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);

      const monthlyConversationsCount = await this.prisma.contact.count({
        where: {
          workspaceId,
          updatedAt: {
            gte: currentMonth,
          },
        },
      });

      // Calcular steps de flows
      const flowStepsCount = await this.prisma.node.count({
        where: {
          flowId: {
            in: await this.prisma.flow
              .findMany({
                where: { workspaceId },
                select: { id: true },
              })
              .then((flows) => flows.map((f) => f.id)),
          },
        },
      });

      // Calcular modelos com chaves próprias e com créditos (aproximação)
      const modelsWithOwnKeysCount = await this.prisma.model.count({
        where: {
          agents: {
            some: {
              workspaceId,
            },
          },
          provider: {
            settings: {
              path: ['apiKey'],
              not: Prisma.JsonNull,
            },
          },
        },
      });

      // Calcular armazenamento (aproximação - seria necessário implementar cálculo real)
      const workspaceCounts = workspace?._count as any;
      const storageUsed =
        (Math.round(
          (workspaceCounts?.contacts || 0) * 0.1 +
            (workspaceCounts?.agents || 0) * 0.5,
        ) *
          100) /
        100;

      // Obter limites do produto atual
      const productLimits = (subscription?.price?.product?.limits as any) || {};

      // Função para obter limite com fallback correto
      const getLimit = (key: string, defaultValue: number = 0) => {
        // Se o campo existe no productLimits, usar seu valor
        if (productLimits[key] !== undefined) {
          return productLimits[key];
        }
        // Caso contrário, usar o valor padrão fornecido
        return defaultValue;
      };

      const usage = {
        // Agentes e Equipes
        agents: {
          current: workspaceCounts?.agents || 0,
          limit: getLimit('agents', 0),
        },
        squads: {
          current: workspaceCounts?.squads || 0,
          limit: getLimit('squads', 0),
        },
        agentsPerSquad: {
          current: maxAgentsPerSquad,
          limit: getLimit('agentsPerSquad', 0),
        },

        // Integrações e Comunicação
        whatsappWeb: {
          current: whatsappWebCount,
          limit: getLimit('whatsappWeb', 0),
        },
        whatsappAPI: {
          current: whatsappAPICount,
          limit: getLimit('whatsappAPI', 0),
        },
        webchat: {
          current: webchatCount,
          limit: getLimit('webchat', 0),
        },
        credentials: {
          current: workspaceCounts?.credentials || 0,
          limit: getLimit('credentials', 0),
        },

        // Automação e Fluxos
        flows: {
          current: workspaceCounts?.flows || 0,
          limit: getLimit('flows', 0),
        },
        flowSteps: {
          current: flowStepsCount,
          limit: getLimit('flowSteps', 0),
        },
        projects: {
          current: workspaceCounts?.projects || 0,
          limit: getLimit('projects', 0),
        },

        // Recursos e Limites
        contacts: {
          current: workspaceCounts?.contacts || 0,
          limit: getLimit('contacts', 0),
        },
        monthlyCredits: {
          current: 0, // TODO: Implementar cálculo real de créditos usados
          limit: getLimit('monthlyCredits', 0),
        },
        conversations: {
          current: monthlyConversationsCount,
          limit: getLimit('monthlyConversations', 0),
        },
        storage: {
          current: storageUsed,
          limit: getLimit('storage', 1), // 1GB como padrão básico
        },

        // Modelos e IA
        modelsWithOwnKeys: {
          current: modelsWithOwnKeysCount,
          limit: getLimit('modelsWithOwnKeys', 0),
        },
        modelsWithCredits: {
          current: 0, // TODO: Implementar cálculo real
          limit: getLimit('modelsWithCredits', 0),
        },
        creditPackages: {
          current: 0, // TODO: Implementar cálculo real
          limit: getLimit('creditPackages', 0),
        },
      };

      // Obter informações sobre downgrades agendados
      const scheduledDowngrades =
        await this.getScheduledDowngrades(workspaceId);

      // Buscar métodos de pagamento se houver customer
      let paymentMethods: any[] = [];
      let defaultPaymentMethod: any = null;
      
      if (subscription?.stripeCustomerId) {
        try {
          // Buscar customer no banco
          const customer = await this.prisma.stripeCustomer.findUnique({
            where: { stripeCustomerId: subscription.stripeCustomerId },
          });

          if (customer) {
            // Buscar métodos de pagamento
            paymentMethods = await this.prisma.stripePaymentMethod.findMany({
              where: { customerId: customer.id },
              orderBy: [
                { isDefault: 'desc' },
                { createdAt: 'desc' },
              ],
              include: {
                customer: {
                  select: {
                    id: true,
                    stripeCustomerId: true,
                    email: true,
                    name: true,
                  },
                },
              },
            });

            // Buscar método padrão
            defaultPaymentMethod = await this.prisma.stripePaymentMethod.findFirst({
              where: { 
                customerId: customer.id,
                isDefault: true,
              },
              include: {
                customer: {
                  select: {
                    id: true,
                    stripeCustomerId: true,
                    email: true,
                    name: true,
                  },
                },
              },
            });

            this.logger.log(`💳 ${paymentMethods.length} métodos de pagamento encontrados para o customer`);
          }
        } catch (error) {
          this.logger.warn(`⚠️ Erro ao buscar métodos de pagamento: ${error.message}`);
        }
      }

      const billingData = {
        subscription: subscription
          ? {
              id: subscription.id,
              status: (subscription.status || 'active').toLowerCase(),
              plan: {
                name: subscription.price.product.name,
                price: subscription.price.unitAmount / 100, // Converter de centavos para valor real
                interval: subscription.price.recurring
                  ? this.normalizeInterval(
                      (subscription.price.recurring as any).interval ||
                        'monthly',
                    )
                  : 'one_time',
              },
              currentPeriodStart:
                subscription.currentPeriodStart?.toISOString(),
              currentPeriodEnd: subscription.currentPeriodEnd?.toISOString(),
              cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
              trialStart: subscription.trialStart?.toISOString(),
              trialEnd: subscription.trialEnd?.toISOString(),
              // Informações sobre mudanças de plano
              metadata: subscription.metadata as any,
              // Informações do Stripe
              stripeCustomerId: subscription.stripeCustomerId,
              stripeSubscriptionId: subscription.stripeSubscriptionId,
            }
          : null,
        // Informações sobre downgrades agendados
        scheduledDowngrades,
        invoices:
          subscription?.invoices?.map((invoice) => ({
            id: invoice.stripeInvoiceId || invoice.id,
            amount: invoice.amountDue / 100, // Converter de centavos para valor real
            status: (invoice.status || 'DRAFT').toLowerCase(),
            dueDate: invoice.dueDate?.toISOString(),
            paidAt: invoice.paidAt?.toISOString(),
            hostedInvoiceUrl: invoice.hostedInvoiceUrl,
          })) || [],
        usage,

        alerts: alerts.map((alert) => ({
          id: alert.id,
          type: (alert.type || 'info').toLowerCase(),
          title: alert.title,
          message: alert.message,
          severity: (alert.severity || 'info').toLowerCase(),
          createdAt: alert.createdAt.toISOString(),
        })),

        // Métodos de pagamento
        paymentMethods: paymentMethods.map((pm) => ({
          id: pm.id,
          stripePaymentMethodId: pm.stripePaymentMethodId,
          customerId: pm.customerId,
          type: pm.type,
          cardBrand: pm.cardBrand,
          cardLast4: pm.cardLast4,
          cardExpMonth: pm.cardExpMonth,
          cardExpYear: pm.cardExpYear,
          isDefault: pm.isDefault,
          metadata: pm.metadata,
          createdAt: pm.createdAt.toISOString(),
          updatedAt: pm.updatedAt.toISOString(),
          customer: pm.customer,
        })),

        defaultPaymentMethod: defaultPaymentMethod ? {
          id: defaultPaymentMethod.id,
          stripePaymentMethodId: defaultPaymentMethod.stripePaymentMethodId,
          customerId: defaultPaymentMethod.customerId,
          type: defaultPaymentMethod.type,
          cardBrand: defaultPaymentMethod.cardBrand,
          cardLast4: defaultPaymentMethod.cardLast4,
          cardExpMonth: defaultPaymentMethod.cardExpMonth,
          cardExpYear: defaultPaymentMethod.cardExpYear,
          isDefault: defaultPaymentMethod.isDefault,
          metadata: defaultPaymentMethod.metadata,
          createdAt: defaultPaymentMethod.createdAt.toISOString(),
          updatedAt: defaultPaymentMethod.updatedAt.toISOString(),
          customer: defaultPaymentMethod.customer,
        } : null,
      };

      return billingData;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter dados de billing: ${error.message}`);
      throw error;
    }
  }

  // 📅 OBTER INFORMAÇÕES SOBRE DOWNGRADES AGENDADOS
  async getScheduledDowngrades(workspaceId: string) {
    this.logger.log(`📅 Obtendo downgrades agendados: ${workspaceId}`);

    try {
      const subscription = await this.prisma.billingSubscription.findUnique({
        where: { workspaceId },
        include: {
          price: {
            include: { product: true },
          },
        },
      });

      if (!subscription) {
        return null;
      }

      // Verificar se há downgrade agendado
      const metadata = subscription.metadata as any;
      if (
        metadata?.downgradeScheduled &&
        metadata?.changeType === 'DOWNGRADE'
      ) {
        return {
          isScheduled: true,
          scheduledAt: metadata.scheduledAt,
          effectiveDate: metadata.effectiveDate,
          currentPlan: subscription.price.product.name,
          newPlan: metadata.newPlanName,
          immediateEffect: false,
        };
      }

      return { isScheduled: false };
    } catch (error) {
      this.logger.error(
        `❌ Erro ao obter downgrades agendados: ${error.message}`,
      );
      throw error;
    }
  }

  // 📊 OBTER STATUS DO SERVIÇO
  async getServiceStatus(workspaceId: string) {
    this.logger.log(`📊 Obtendo status do serviço: ${workspaceId}`);

    try {
      const serviceStatus = await this.prisma.serviceStatus.findUnique({
        where: { workspaceId },
        include: {
          alerts: {
            where: { isResolved: false },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!serviceStatus) {
        throw new Error('Status de serviço não encontrado');
      }

      return serviceStatus;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter status do serviço: ${error.message}`);
      throw error;
    }
  }

  // 🔔 LISTAR ALERTAS DE BILLING
  async getBillingAlerts(workspaceId: string, isResolved?: boolean) {
    this.logger.log(`🔔 Obtendo alertas de billing: ${workspaceId}`);

    try {
      const where: any = { workspaceId };
      if (isResolved !== undefined) where.isResolved = isResolved;

      const alerts = await this.prisma.billingAlert.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      return alerts;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter alertas: ${error.message}`);
      throw error;
    }
  }

  // ✅ MARCAR ALERTA COMO RESOLVIDO
  async resolveAlert(alertId: string) {
    this.logger.log(`✅ Marcando alerta como resolvido: ${alertId}`);

    try {
      const alert = await this.prisma.billingAlert.update({
        where: { id: alertId },
        data: {
          isResolved: true,
        },
      });

      return alert;
    } catch (error) {
      this.logger.error(`❌ Erro ao resolver alerta: ${error.message}`);
      throw error;
    }
  }

  // 📋 OBTER INVOICES
  async getInvoices(subscriptionId: string) {
    this.logger.log(`📋 Obtendo invoices da assinatura: ${subscriptionId}`);

    try {
      const invoices = await this.prisma.billingInvoice.findMany({
        where: { subscriptionId },
        orderBy: { createdAt: 'desc' },
      });

      return invoices;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter invoices: ${error.message}`);
      throw error;
    }
  }

  // 📅 AGENDAR DOWNGRADE DE FORMA CONTROLADA
  async scheduleDowngrade(workspaceId: string, newPriceId: string) {
    this.logger.log('📅 Agendando downgrade de forma controlada...');

    try {
      // Buscar assinatura atual
      const currentSubscription =
        await this.prisma.billingSubscription.findUnique({
          where: { workspaceId },
          include: {
            price: {
              include: { product: true },
            },
          },
        });

      if (!currentSubscription) {
        throw new Error('Assinatura não encontrada');
      }

      // Buscar novo preço
      const newPrice = await this.prisma.price.findUnique({
        where: { id: newPriceId },
        include: { product: true },
      });

      if (!newPrice) {
        throw new Error('Novo preço não encontrado');
      }

      // Verificar se é realmente um downgrade
      const currentPrice = currentSubscription.price.unitAmount || 0;
      const newPriceAmount = newPrice.unitAmount || 0;

      if (newPriceAmount >= currentPrice) {
        throw new Error('Operação não é um downgrade');
      }

      // Calcular data do final do período atual
      const currentPeriodEnd =
        currentSubscription.currentPeriodEnd || new Date();

      if (!this.stripe) {
        throw new Error('Stripe não configurado');
      }

      // 🚫 BLOQUEAR MUDANÇA IMEDIATA - AGENDAR PARA O FINAL DO PERÍODO
      await this.stripe.subscriptions.update(
        currentSubscription.stripeSubscriptionId!,
        {
          items: [
            {
              id:
                (
                  await this.stripe.subscriptionItems.list({
                    subscription: currentSubscription.stripeSubscriptionId!,
                  })
                ).data[0]?.id || '',
              price: newPrice.stripePriceId!,
            },
          ],
          proration_behavior: 'none', // Sem prorata
          billing_cycle_anchor: Math.floor(
            currentPeriodEnd.getTime() / 1000,
          ) as any, // Forçar início no final do período
          proration_date: Math.floor(currentPeriodEnd.getTime() / 1000), // Data específica para prorata
        },
      );

      // Atualizar no banco
      await this.prisma.billingSubscription.update({
        where: { id: currentSubscription.id },
        data: {
          metadata: {
            ...(currentSubscription.metadata as Record<string, any>),
            downgradeScheduled: true,
            changeType: 'DOWNGRADE',
            scheduledAt: new Date().toISOString(),
            effectiveDate: currentPeriodEnd.toISOString(),
            previousPriceId: currentSubscription.priceId,
            newPriceId: newPrice.id,
            previousPlanName: currentSubscription.price.product.name,
            newPlanName: newPrice.product.name,
            immediateEffect: false,
          },
        },
      });

      // Criar alerta
      await this.prisma.billingAlert.create({
        data: {
          workspaceId,
          type: 'SUBSCRIPTION_DOWNGRADE_SCHEDULED' as any,
          title: 'Downgrade Agendado',
          message: `Seu plano será alterado para ${newPrice.product.name} em ${currentPeriodEnd.toLocaleDateString('pt-BR')}. Até lá, você continuará com o plano atual.`,
          severity: 'INFO',
          isResolved: false,
          metadata: {
            previousPlan: currentSubscription.price.product.name,
            newPlan: newPrice.product.name,
            scheduledDate: currentPeriodEnd.toISOString(),
            subscriptionId: currentSubscription.id,
          },
        },
      });

      this.logger.log(
        `✅ Downgrade agendado para ${currentPeriodEnd.toISOString()}`,
      );
      return {
        success: true,
        scheduledDate: currentPeriodEnd,
        currentPlan: currentSubscription.price.product.name,
        newPlan: newPrice.product.name,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao agendar downgrade: ${error.message}`);
      throw error;
    }
  }

  // 🗑️ CANCELAR ASSINATURA
  async cancelSubscription(subscriptionId: string) {
    this.logger.log(`🗑️ Cancelando assinatura: ${subscriptionId}`);

    try {
      const subscription = await this.prisma.billingSubscription.findUnique({
        where: { id: subscriptionId },
      });

      if (!subscription) {
        throw new Error('Assinatura não encontrada');
      }

      // Cancelar no Stripe
      if (subscription.stripeSubscriptionId && this.stripe) {
        await this.stripe.subscriptions.update(
          subscription.stripeSubscriptionId,
          {
            cancel_at_period_end: true,
          },
        );
      }

      // Atualizar no banco
      await this.prisma.billingSubscription.update({
        where: { id: subscriptionId },
        data: {
          cancelAtPeriodEnd: true,
          canceledAt: new Date(),
        },
      });

      return subscription;
    } catch (error) {
      this.logger.error(`❌ Erro ao cancelar assinatura: ${error.message}`);
      throw error;
    }
  }

  // 🚀 SISTEMA DE DOWNGRADE ATUALIZADO - SOLUÇÃO NATIVA DO STRIPE
  // - Upgrades: aplicados imediatamente com prorata (proration_behavior: 'create_prorations')
  // - Downgrades: agendados para o próximo ciclo sem prorata (proration_behavior: 'none')
  // - Customer Portal ativo para permitir mudanças de plano
  // - O Stripe controla automaticamente prorata baseado no tipo de mudança

  // 📊 PROCESSAR WEBHOOK DO STRIPE
  async processStripeWebhook(
    rawBody: any,
    signature: string,
    webhookSecret: string,
  ) {
    this.logger.log('📊 Processando webhook do Stripe...');
    this.logger.log(
      `🔍 Signature recebida: ${signature ? 'Presente' : 'Ausente'}`,
    );

    try {
      // Verificar assinatura do webhook
      if (!this.stripe) {
        throw new Error('Stripe não configurado');
      }

      this.logger.log('🔍 Validando assinatura do webhook...');

      // Obter o raw body do request
      if (!rawBody) {
        throw new Error('Raw body não encontrado no request');
      }

      // Converter para string se necessário
      const bodyString =
        typeof rawBody === 'string' ? rawBody : rawBody.toString();
      this.logger.log(`🔍 Raw body length: ${bodyString.length} chars`);

      const stripeEvent = this.stripe.webhooks.constructEvent(
        bodyString,
        signature,
        webhookSecret,
      );

      this.logger.log(`✅ Webhook validado. Tipo: ${stripeEvent.type}`);

      // Processar evento
      await this.handleStripeWebhook(stripeEvent);

      this.logger.log('✅ Webhook processado com sucesso');
      return true;
    } catch (error) {
      this.logger.error(`❌ Erro ao processar webhook: ${error.message}`);
      this.logger.error(`❌ Stack trace: ${error.stack}`);
      throw error;
    }
  }

  // 🔧 MÉTODO AUXILIAR: Buscar configuração de produtos para Customer Portal
  private async getCustomerPortalProductsConfig() {
    const products = await this.prisma.product.findMany({
      where: { active: true },
      include: {
        prices: {
          where: { active: true, stripePriceId: { not: null } },
        },
      },
      orderBy: { name: 'asc' },
    });

    const productsConfig = products
      .filter((product) => product.stripeProductId)
      .map((product) => ({
        product: product.stripeProductId!,
        prices: product.prices
          .filter((price) => price.stripePriceId)
          .map((price) => price.stripePriceId!),
      }))
      .filter((config) => config.prices.length > 0);

    this.logger.log(
      `📦 Configurando Customer Portal com ${productsConfig.length} produtos`,
    );
    return productsConfig;
  }

  // 🚫 INTERCEPTAR MUDANÇAS DE PLANO VIA CUSTOMER PORTAL
  async interceptSubscriptionChange(workspaceId: string, newPriceId: string) {
    this.logger.log('🚫 Interceptando mudança de plano via Customer Portal...');

    try {
      // Buscar assinatura atual
      const currentSubscription =
        await this.prisma.billingSubscription.findUnique({
          where: { workspaceId },
          include: {
            price: {
              include: { product: true },
            },
          },
        });

      if (!currentSubscription) {
        throw new Error('Assinatura não encontrada');
      }

      // Buscar novo preço
      const newPrice = await this.prisma.price.findUnique({
        where: { id: newPriceId },
        include: { product: true },
      });

      if (!newPrice) {
        throw new Error('Novo preço não encontrado');
      }

      // Determinar se é upgrade ou downgrade
      const currentPrice = currentSubscription.price.unitAmount || 0;
      const newPriceAmount = newPrice.unitAmount || 0;
      const isUpgrade = newPriceAmount > currentPrice;
      const isDowngrade = newPriceAmount < currentPrice;

      this.logger.log(
        `💰 Análise: ${currentPrice} → ${newPriceAmount} (${isUpgrade ? 'UPGRADE' : isDowngrade ? 'DOWNGRADE' : 'MESMO_PRECO'})`,
      );

      // ✅ PERMITIR TODAS AS MUDANÇAS VIA CUSTOMER PORTAL
      // O Stripe vai controlar o prorata automaticamente baseado nos parâmetros
      this.logger.log(
        '✅ Mudança permitida via Customer Portal - Stripe controlará prorata',
      );

      return {
        allowed: true,
        changeType: isUpgrade
          ? 'UPGRADE'
          : isDowngrade
            ? 'DOWNGRADE'
            : 'SAME_PRICE',
        willHaveProrata: isUpgrade, // Upgrades terão prorata
        noProrata: isDowngrade, // Downgrades não terão prorata
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao interceptar mudança: ${error.message}`);
      throw error;
    }
  }

  // 🏠 CRIAR SESSÃO DO CUSTOMER PORTAL
  async createCustomerPortalSession(workspaceId: string, returnUrl: string) {
    this.logger.log('🏠 Criando sessão do Customer Portal...');

    if (!this.stripe) {
      throw new Error('Stripe não configurado');
    }

    try {
      // Buscar a assinatura do workspace
      const subscription = await this.prisma.billingSubscription.findUnique({
        where: { workspaceId },
        include: {
          workspace: {
            include: {
              createdBy: true,
            },
          },
        },
      });

      if (!subscription) {
        throw new Error('Assinatura não encontrada para este workspace');
      }

      // Verificar se o customer existe no Stripe
      let stripeCustomerId = subscription.stripeCustomerId;

      if (!stripeCustomerId) {
        throw new Error('Customer ID do Stripe não encontrado');
      }

      try {
        // Tentar buscar o customer no Stripe para verificar se existe
        await this.stripe.customers.retrieve(stripeCustomerId);
      } catch (customerError) {
        // Se o customer não existe, criar um novo
        if (customerError.message?.includes('No such customer')) {
          this.logger.warn(
            `⚠️ Customer ${stripeCustomerId} não existe no Stripe, criando novo customer...`,
          );

          const newCustomer = await this.stripe.customers.create({
            email:
              subscription.workspace.createdBy?.email ||
              'workspace@supersquad.com',
            name: subscription.workspace.name,
            metadata: {
              workspaceId: subscription.workspaceId,
              workspaceSlug: subscription.workspace.slug,
              recreatedAt: new Date().toISOString(),
            },
          });

          // Atualizar o customer ID no banco
          await this.prisma.billingSubscription.update({
            where: { workspaceId },
            data: {
              stripeCustomerId: newCustomer.id,
              metadata: {
                ...(subscription.metadata as Record<string, any>),
                customerRecreatedAt: new Date().toISOString(),
                oldCustomerId: stripeCustomerId,
                newCustomerId: newCustomer.id,
              },
            },
          });

          stripeCustomerId = newCustomer.id;
          this.logger.log(`✅ Novo customer criado: ${newCustomer.id}`);
        } else {
          throw customerError;
        }
      }

      // Criar sessão do Customer Portal
      try {
        const session = await this.stripe.billingPortal.sessions.create({
          customer: stripeCustomerId,
          return_url: returnUrl,
        });

        this.logger.log(`✅ Sessão do Customer Portal criada: ${session.id}`);
        return {
          id: session.id,
          url: session.url,
        };
      } catch (portalError) {
        // Se não houver configuração, criar uma configuração padrão
        if (portalError.message?.includes('configuration')) {
          this.logger.warn(
            '⚠️ Configuração do Customer Portal não encontrada, criando configuração padrão...',
          );

          // Buscar produtos e preços do banco dinamicamente
          const productsConfig = await this.getCustomerPortalProductsConfig();

          // Criar configuração padrão do Customer Portal
          const configuration =
            await this.stripe.billingPortal.configurations.create({
              business_profile: {
                headline: 'Gerencie sua assinatura - SuperSquad',
              },
              features: {
                payment_method_update: { enabled: true },
                invoice_history: { enabled: true },
                customer_update: {
                  enabled: true,
                  allowed_updates: ['address', 'phone', 'tax_id'],
                },
                subscription_cancel: {
                  enabled: true,
                  mode: 'at_period_end',
                },
                subscription_update: {
                  enabled: true, // ✅ PERMITIR mudanças de plano
                  default_allowed_updates: ['price'], // Permitir mudanças de preço
                  products: productsConfig,
                  // O Stripe vai controlar prorata automaticamente baseado no tipo de mudança
                },
              },
            });

          this.logger.log(`✅ Configuração padrão criada: ${configuration.id}`);

          // Tentar criar sessão novamente com a configuração criada
          const session = await this.stripe.billingPortal.sessions.create({
            customer: stripeCustomerId,
            return_url: returnUrl,
            configuration: configuration.id,
          });

          this.logger.log(
            `✅ Sessão do Customer Portal criada com configuração padrão: ${session.id}`,
          );
          return {
            id: session.id,
            url: session.url,
          };
        }

        throw portalError;
      }
    } catch (error) {
      this.logger.error(
        `❌ Erro ao criar sessão do Customer Portal: ${error.message}`,
      );
      throw error;
    }
  }

  // 🧪 PROCESSAR WEBHOOK EM MODO DESENVOLVIMENTO
  async processWebhookInDevelopmentMode(rawBody: any) {
    this.logger.warn(
      '🧪 Modo desenvolvimento: tentando processar sem validação de assinatura',
    );

    try {
      // Tentar parsear o evento diretamente do raw body
      if (!rawBody) {
        throw new Error('Raw body não encontrado para modo desenvolvimento');
      }

      // Converter para string se necessário
      const bodyString =
        typeof rawBody === 'string' ? rawBody : rawBody.toString();
      const eventData = JSON.parse(bodyString);
      this.logger.log(`🧪 Processando evento mock: ${eventData.type}`);
      await this.handleStripeWebhook(eventData);

      return true;
    } catch (devError) {
      this.logger.error(
        `❌ Erro mesmo em modo desenvolvimento: ${devError.message}`,
      );
      throw devError;
    }
  }

  // 💳 MÉTODOS DE PAGAMENTO

  // 🎯 CRIAR MÉTODO DE PAGAMENTO
  async createPaymentMethod(data: {
    stripeCustomerId: string;
    type: string;
    cardBrand?: string;
    cardLast4?: string;
    cardExpMonth?: number;
    cardExpYear?: number;
    isDefault?: boolean;
    metadata?: Record<string, any>;
  }) {
    this.logger.log('💳 Criando método de pagamento...');

    try {
      // Verificar se o customer existe no banco
      const customer = await this.prisma.stripeCustomer.findUnique({
        where: { stripeCustomerId: data.stripeCustomerId },
      });

      if (!customer) {
        throw new Error('Customer não encontrado');
      }

      // Se este método será o padrão, remover o padrão atual
      if (data.isDefault) {
        await this.prisma.stripePaymentMethod.updateMany({
          where: { 
            customerId: customer.id,
            isDefault: true 
          },
          data: { isDefault: false },
        });
      }

      // Criar o método de pagamento
      const paymentMethod = await this.prisma.stripePaymentMethod.create({
        data: {
          stripePaymentMethodId: `pm_mock_${Date.now()}`, // Mock para desenvolvimento
          customerId: customer.id,
          type: data.type,
          cardBrand: data.cardBrand,
          cardLast4: data.cardLast4,
          cardExpMonth: data.cardExpMonth,
          cardExpYear: data.cardExpYear,
          isDefault: data.isDefault || false,
          metadata: data.metadata || {},
        },
        include: {
          customer: true,
        },
      });

      this.logger.log(`✅ Método de pagamento criado: ${paymentMethod.id}`);
      return paymentMethod;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar método de pagamento: ${error.message}`);
      throw error;
    }
  }

  // 📋 LISTAR MÉTODOS DE PAGAMENTO DO CUSTOMER
  async getCustomerPaymentMethods(customerId: string) {
    this.logger.log(`📋 Listando métodos de pagamento do customer: ${customerId}`);

    try {
      const paymentMethods = await this.prisma.stripePaymentMethod.findMany({
        where: { customerId },
        orderBy: [
          { isDefault: 'desc' },
          { createdAt: 'desc' },
        ],
        include: {
          customer: {
            select: {
              id: true,
              stripeCustomerId: true,
              email: true,
              name: true,
            },
          },
        },
      });

      this.logger.log(`✅ ${paymentMethods.length} métodos de pagamento encontrados`);
      return paymentMethods;
    } catch (error) {
      this.logger.error(`❌ Erro ao listar métodos de pagamento: ${error.message}`);
      throw error;
    }
  }

  // 🔄 ATUALIZAR MÉTODO DE PAGAMENTO
  async updatePaymentMethod(
    paymentMethodId: string,
    data: {
      isDefault?: boolean;
      metadata?: Record<string, any>;
    }
  ) {
    this.logger.log(`🔄 Atualizando método de pagamento: ${paymentMethodId}`);

    try {
      // Se este método será o padrão, remover o padrão atual
      if (data.isDefault) {
        const currentMethod = await this.prisma.stripePaymentMethod.findUnique({
          where: { id: paymentMethodId },
          include: { customer: true },
        });

        if (currentMethod) {
          await this.prisma.stripePaymentMethod.updateMany({
            where: { 
              customerId: currentMethod.customerId,
              isDefault: true,
              id: { not: paymentMethodId },
            },
            data: { isDefault: false },
          });
        }
      }

      const paymentMethod = await this.prisma.stripePaymentMethod.update({
        where: { id: paymentMethodId },
        data: {
          isDefault: data.isDefault,
          metadata: data.metadata,
        },
        include: {
          customer: {
            select: {
              id: true,
              stripeCustomerId: true,
              email: true,
              name: true,
            },
          },
        },
      });

      this.logger.log(`✅ Método de pagamento atualizado: ${paymentMethod.id}`);
      return paymentMethod;
    } catch (error) {
      this.logger.error(`❌ Erro ao atualizar método de pagamento: ${error.message}`);
      throw error;
    }
  }

  // 🗑️ REMOVER MÉTODO DE PAGAMENTO
  async deletePaymentMethod(paymentMethodId: string) {
    this.logger.log(`🗑️ Removendo método de pagamento: ${paymentMethodId}`);

    try {
      const paymentMethod = await this.prisma.stripePaymentMethod.delete({
        where: { id: paymentMethodId },
        include: {
          customer: {
            select: {
              id: true,
              stripeCustomerId: true,
              email: true,
              name: true,
            },
          },
        },
      });

      this.logger.log(`✅ Método de pagamento removido: ${paymentMethod.id}`);
      return paymentMethod;
    } catch (error) {
      this.logger.error(`❌ Erro ao remover método de pagamento: ${error.message}`);
      throw error;
    }
  }

  // 🎯 DEFINIR MÉTODO DE PAGAMENTO PADRÃO
  async setDefaultPaymentMethod(paymentMethodId: string) {
    this.logger.log(`🎯 Definindo método de pagamento padrão: ${paymentMethodId}`);

    try {
      const paymentMethod = await this.prisma.stripePaymentMethod.findUnique({
        where: { id: paymentMethodId },
        include: { customer: true },
      });

      if (!paymentMethod) {
        throw new Error('Método de pagamento não encontrado');
      }

      // Remover o padrão atual
      await this.prisma.stripePaymentMethod.updateMany({
        where: { 
          customerId: paymentMethod.customerId,
          isDefault: true,
        },
        data: { isDefault: false },
      });

      // Definir o novo padrão
      const updatedPaymentMethod = await this.prisma.stripePaymentMethod.update({
        where: { id: paymentMethodId },
        data: { isDefault: true },
        include: {
          customer: {
            select: {
              id: true,
              stripeCustomerId: true,
              email: true,
              name: true,
            },
          },
        },
      });

      this.logger.log(`✅ Método de pagamento definido como padrão: ${updatedPaymentMethod.id}`);
      return updatedPaymentMethod;
    } catch (error) {
      this.logger.error(`❌ Erro ao definir método padrão: ${error.message}`);
      throw error;
    }
  }

  // 📊 OBTER MÉTODO DE PAGAMENTO PADRÃO
  async getDefaultPaymentMethod(customerId: string) {
    this.logger.log(`📊 Obtendo método de pagamento padrão do customer: ${customerId}`);

    try {
      const paymentMethod = await this.prisma.stripePaymentMethod.findFirst({
        where: { 
          customerId,
          isDefault: true,
        },
        include: {
          customer: {
            select: {
              id: true,
              stripeCustomerId: true,
              email: true,
              name: true,
            },
          },
        },
      });

      if (paymentMethod) {
        this.logger.log(`✅ Método padrão encontrado: ${paymentMethod.id}`);
      } else {
        this.logger.log(`ℹ️ Nenhum método padrão encontrado para o customer`);
      }

      return paymentMethod;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter método padrão: ${error.message}`);
      throw error;
    }
  }

  // 🆕 CRIAR OU ATUALIZAR STRIPE CUSTOMER (FUNÇÃO CENTRALIZADA)
  async createOrUpdateStripeCustomer(data: {
    stripeCustomerId: string;
    workspaceId: string;
    email?: string;
    name?: string;
    phone?: string;
    address?: any;
    metadata?: any;
  }) {
    this.logger.log(`🆕 Criando/atualizando StripeCustomer: ${data.stripeCustomerId}`);

    try {
      // Buscar workspace para obter informações do usuário
      const workspace = await this.prisma.workspace.findUnique({
        where: { id: data.workspaceId },
        include: { createdBy: true },
      });

      if (!workspace) {
        throw new Error(`Workspace não encontrado: ${data.workspaceId}`);
      }

      // Buscar customer existente
      const existingCustomer = await this.prisma.stripeCustomer.findUnique({
        where: { stripeCustomerId: data.stripeCustomerId },
      });

      if (existingCustomer) {
        this.logger.log(`✅ StripeCustomer já existe: ${data.stripeCustomerId}`);
        return existingCustomer;
      }

      // Buscar informações do customer no Stripe se não for teste
      let customerData: any = {};
      try {
        if (!data.stripeCustomerId.startsWith('cus_test_')) {
          const stripeCustomer = await this.stripe.customers.retrieve(data.stripeCustomerId);
          
          // Verificar se o customer não foi deletado
          if (stripeCustomer.deleted) {
            throw new Error('Customer foi deletado no Stripe');
          }
          
          customerData = {
            email: stripeCustomer.email || data.email || workspace.createdBy?.email || 'workspace@supersquad.com',
            name: stripeCustomer.name || data.name || workspace.createdBy?.name || workspace.name,
            phone: stripeCustomer.phone || data.phone || null,
            address: stripeCustomer.address ? JSON.parse(JSON.stringify(stripeCustomer.address)) : (data.address || {}),
            metadata: {
              ...(stripeCustomer.metadata ? JSON.parse(JSON.stringify(stripeCustomer.metadata)) : {}),
              ...(data.metadata || {}),
              workspaceId: data.workspaceId,
              createdFromWebhook: true,
            },
          };
        } else {
          // Dados mock para testes
          customerData = {
            email: data.email || workspace.createdBy?.email || 'workspace@supersquad.com',
            name: data.name || workspace.createdBy?.name || workspace.name,
            phone: data.phone || null,
            address: data.address || {},
            metadata: { 
              ...(data.metadata || {}),
              test: true, 
              workspaceId: data.workspaceId,
              createdFromWebhook: true,
            },
          };
        }

        // Criar StripeCustomer no banco
        const customer = await this.prisma.stripeCustomer.create({
          data: {
            stripeCustomerId: data.stripeCustomerId,
            userId: workspace.createdBy?.id || workspace.id,
            email: customerData.email,
            name: customerData.name,
            phone: customerData.phone,
            address: customerData.address,
            metadata: customerData.metadata,
          },
        });

        this.logger.log(`✅ StripeCustomer criado: ${data.stripeCustomerId}`);
        return customer;
      } catch (stripeError) {
        this.logger.error(`❌ Erro ao buscar customer no Stripe: ${stripeError.message}`);
        
        // Criar com dados básicos do workspace
        const customer = await this.prisma.stripeCustomer.create({
          data: {
            stripeCustomerId: data.stripeCustomerId,
            userId: workspace.createdBy?.id || workspace.id,
            email: data.email || workspace.createdBy?.email || 'workspace@supersquad.com',
            name: data.name || workspace.createdBy?.name || workspace.name,
            phone: data.phone || null,
            address: data.address || {},
            metadata: { 
              ...(data.metadata || {}),
              workspaceId: data.workspaceId,
              createdFromWebhook: true,
              error: stripeError.message,
            },
          },
        });

        this.logger.log(`✅ StripeCustomer criado com dados básicos: ${data.stripeCustomerId}`);
        return customer;
      }
    } catch (error) {
      this.logger.error(`❌ Erro ao criar/atualizar StripeCustomer: ${error.message}`);
      throw error;
    }
  }

  // 🔄 SINCRONIZAR MÉTODOS DE PAGAMENTO DO STRIPE
  async syncPaymentMethodsFromStripe(customerId: string, workspaceId: string) {
    this.logger.log(`🔄 Sincronizando métodos de pagamento do Stripe para customer: ${customerId}`);

    try {
      // Verificar se o customer existe no banco
      const customer = await this.prisma.stripeCustomer.findUnique({
        where: { stripeCustomerId: customerId },
      });

      if (!customer) {
        throw new Error('Customer não encontrado no banco de dados');
      }

      // Buscar métodos de pagamento do Stripe
      this.logger.log(`🔍 Buscando métodos de pagamento do Stripe para customer: ${customerId}`);
      const stripePaymentMethods = await this.stripeService.getStripePaymentMethodsFromAPI(customerId);
      
      this.logger.log(`📊 Métodos encontrados no Stripe: ${stripePaymentMethods?.length || 0}`);
      
      if (!stripePaymentMethods || stripePaymentMethods.length === 0) {
        this.logger.log('ℹ️ Nenhum método de pagamento encontrado no Stripe');
        return {
          synced: 0,
          created: 0,
          updated: 0,
          methods: [],
        };
      }

      let created = 0;
      let updated = 0;
      const syncedMethods: any[] = [];

      // Processar cada método de pagamento do Stripe
      for (const stripeMethod of stripePaymentMethods) {
        try {
          // Verificar se o método já existe no banco
          const existingMethod = await this.prisma.stripePaymentMethod.findFirst({
            where: {
              stripePaymentMethodId: stripeMethod.id,
              customerId: customer.id,
            },
          });

          if (existingMethod) {
            // Atualizar método existente
            const updatedMethod = await this.prisma.stripePaymentMethod.update({
              where: { id: existingMethod.id },
              data: {
                type: stripeMethod.type,
                cardBrand: stripeMethod.card?.brand,
                cardLast4: stripeMethod.card?.last4,
                cardExpMonth: stripeMethod.card?.exp_month,
                cardExpYear: stripeMethod.card?.exp_year,
                metadata: stripeMethod.metadata || {},
                updatedAt: new Date(),
              },
              include: {
                customer: true,
              },
            });

            syncedMethods.push(updatedMethod);
            updated++;
            this.logger.log(`✅ Método de pagamento atualizado: ${updatedMethod.id}`);
          } else {
            // Criar novo método de pagamento
            const newMethod = await this.prisma.stripePaymentMethod.create({
              data: {
                stripePaymentMethodId: stripeMethod.id,
                customerId: customer.id,
                type: stripeMethod.type,
                cardBrand: stripeMethod.card?.brand,
                cardLast4: stripeMethod.card?.last4,
                cardExpMonth: stripeMethod.card?.exp_month,
                cardExpYear: stripeMethod.card?.exp_year,
                isDefault: false, // Será definido pelo Stripe se necessário
                metadata: stripeMethod.metadata || {},
              },
              include: {
                customer: true,
              },
            });

            syncedMethods.push(newMethod);
            created++;
            this.logger.log(`✅ Novo método de pagamento criado: ${newMethod.id}`);
          }
        } catch (methodError) {
          this.logger.error(`❌ Erro ao processar método ${stripeMethod.id}: ${methodError.message}`);
          // Continuar com os outros métodos mesmo se um falhar
        }
      }

      // Verificar se há um método padrão no Stripe e sincronizar
      const defaultPaymentMethod = await this.stripeService.getDefaultPaymentMethodFromStripe(customerId);
      if (defaultPaymentMethod) {
        // Atualizar método padrão no banco
        await this.prisma.stripePaymentMethod.updateMany({
          where: { 
            customerId: customer.id,
            isDefault: true 
          },
          data: { isDefault: false },
        });

        const defaultMethod = await this.prisma.stripePaymentMethod.findFirst({
          where: {
            stripePaymentMethodId: defaultPaymentMethod.id,
            customerId: customer.id,
          },
        });

        if (defaultMethod) {
          await this.prisma.stripePaymentMethod.update({
            where: { id: defaultMethod.id },
            data: { isDefault: true },
          });
          this.logger.log(`✅ Método padrão sincronizado: ${defaultMethod.id}`);
        }
      } else {
        this.logger.log('ℹ️ Nenhum método padrão encontrado no Stripe, verificando métodos locais...');
        
        // Se não há método padrão no Stripe, verificar se há apenas um método
        // Se sim, torná-lo padrão automaticamente
        const allMethods = await this.prisma.stripePaymentMethod.findMany({
          where: { customerId: customer.id },
        });

        this.logger.log(`📊 Total de métodos encontrados para o customer: ${allMethods.length}`);

        if (allMethods.length === 1 && !allMethods[0].isDefault) {
          // Se há apenas um método e ele não é padrão, torná-lo padrão
          this.logger.log(`🎯 Definindo único método como padrão: ${allMethods[0].id}`);
          await this.prisma.stripePaymentMethod.update({
            where: { id: allMethods[0].id },
            data: { isDefault: true },
          });
          this.logger.log(`✅ Único método de pagamento definido como padrão: ${allMethods[0].id}`);
        } else if (allMethods.length > 1) {
          // Se há múltiplos métodos e nenhum é padrão, definir o primeiro como padrão
          const hasDefault = allMethods.some(method => method.isDefault);
          this.logger.log(`📊 Múltiplos métodos encontrados, tem padrão: ${hasDefault}`);
          if (!hasDefault) {
            this.logger.log(`🎯 Definindo primeiro método como padrão: ${allMethods[0].id}`);
            await this.prisma.stripePaymentMethod.update({
              where: { id: allMethods[0].id },
              data: { isDefault: true },
            });
            this.logger.log(`✅ Primeiro método de pagamento definido como padrão: ${allMethods[0].id}`);
          }
        } else {
          this.logger.log(`ℹ️ Nenhuma ação necessária para métodos padrão`);
        }
      }

      const result = {
        synced: created + updated,
        created,
        updated,
        methods: syncedMethods,
      };

      this.logger.log(`✅ Sincronização concluída: ${created} criados, ${updated} atualizados`);
      return result;
    } catch (error) {
      this.logger.error(`❌ Erro ao sincronizar métodos de pagamento: ${error.message}`);
      throw error;
    }
  }
}
