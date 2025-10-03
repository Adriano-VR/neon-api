"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var BillingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
const stripe_1 = require("../../stripe");
const stripe_service_1 = require("../../stripe/stripe.service");
let BillingService = BillingService_1 = class BillingService {
    constructor(prisma, configService, stripeService) {
        this.prisma = prisma;
        this.configService = configService;
        this.stripeService = stripeService;
        this.logger = new common_1.Logger(BillingService_1.name);
        const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
        if (stripeKey) {
            this.stripe = new stripe_1.StripeClient().getClient();
        }
        else {
            this.logger.warn('⚠️ STRIPE_SECRET_KEY não configurada - funcionalidades de billing desabilitadas');
        }
    }
    normalizeInterval(interval) {
        const normalizedInterval = interval.toLowerCase();
        if (normalizedInterval === 'year') {
            return 'yearly';
        }
        if (normalizedInterval === 'month') {
            return 'monthly';
        }
        return normalizedInterval;
    }
    createStripeCustomer(workspaceId, email, name) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🎯 Criando customer no Stripe...');
            if (!this.stripe) {
                throw new Error('Stripe não configurado');
            }
            try {
                const customer = yield this.stripe.customers.create({
                    email,
                    name,
                    metadata: {
                        workspaceId,
                    },
                });
                this.logger.log(`✅ Customer criado com sucesso: ${customer.id}`);
                return customer;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar customer: ${error.message}`);
                throw error;
            }
        });
    }
    createSubscription(workspaceId, planId, addonIds) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            this.logger.log('💳 Criando assinatura...');
            if (!this.stripe) {
                throw new Error('Stripe não configurado');
            }
            try {
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: workspaceId },
                    include: {
                        subscription: true,
                        createdBy: true,
                    },
                });
                if (!workspace) {
                    throw new Error('Workspace não encontrado');
                }
                const price = yield this.prisma.price.findUnique({
                    where: { id: planId },
                    include: { product: true },
                });
                if (!price) {
                    throw new Error('Preço não encontrado');
                }
                if (workspace.subscription) {
                    throw new Error('Workspace já possui assinatura');
                }
                const customer = yield this.createStripeCustomer(workspaceId, ((_a = workspace.createdBy) === null || _a === void 0 ? void 0 : _a.email) || 'workspace@supersquad.com', ((_b = workspace.createdBy) === null || _b === void 0 ? void 0 : _b.name) || workspace.name);
                const stripeSubscription = yield this.stripe.subscriptions.create({
                    customer: customer.id,
                    items: [{ price: price.stripePriceId }],
                    trial_period_days: ((_c = price.recurring) === null || _c === void 0 ? void 0 : _c.trial_period_days) || undefined,
                    metadata: {
                        workspaceId,
                        priceId: price.id,
                    },
                });
                const subscription = yield this.prisma.billingSubscription.create({
                    data: {
                        workspaceId,
                        priceId: price.id,
                        stripeSubscriptionId: stripeSubscription.id,
                        stripeCustomerId: customer.id,
                        status: this.mapStripeStatus(stripeSubscription.status),
                        currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
                        currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
                        trialStart: stripeSubscription.trial_start
                            ? new Date(stripeSubscription.trial_start * 1000)
                            : null,
                        trialEnd: stripeSubscription.trial_end
                            ? new Date(stripeSubscription.trial_end * 1000)
                            : null,
                    },
                });
                yield this.prisma.billingAccount.create({
                    data: {
                        workspaceId,
                        subscriptionId: subscription.id,
                    },
                });
                yield this.prisma.serviceStatus.create({
                    data: {
                        workspaceId,
                        subscriptionStatus: subscription.status,
                        billingStatus: 'ACTIVE',
                    },
                });
                if (addonIds && addonIds.length > 0) {
                    yield this.addAddonsToSubscription(subscription.id, addonIds);
                }
                this.logger.log(`✅ Assinatura criada com sucesso: ${subscription.id}`);
                return subscription;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar assinatura: ${error.message}`);
                throw error;
            }
        });
    }
    createFreeSubscription(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🆓 Criando assinatura gratuita...');
            try {
                const existingSubscription = yield this.prisma.billingSubscription.findUnique({
                    where: { workspaceId },
                });
                if (existingSubscription) {
                    this.logger.log(`⚠️ Workspace ${workspaceId} já possui assinatura`);
                    return existingSubscription;
                }
                const freeProduct = yield this.prisma.product.findUnique({
                    where: { slug: 'free' },
                    include: { prices: true },
                });
                if (!freeProduct) {
                    throw new Error('Plano gratuito não encontrado no sistema');
                }
                const freePrice = freeProduct.prices[0];
                if (!freePrice) {
                    throw new Error('Preço para plano gratuito não encontrado');
                }
                this.logger.log(`📦 Usando plano: ${freeProduct.name} (${freePrice.nickname})`);
                const currentDate = new Date();
                const nextMonth = new Date(currentDate);
                nextMonth.setMonth(nextMonth.getMonth() + 1);
                const subscription = yield this.prisma.billingSubscription.create({
                    data: {
                        workspaceId,
                        priceId: freePrice.id,
                        stripeSubscriptionId: null,
                        stripeCustomerId: null,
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
                            isFreePlan: true,
                        },
                    },
                });
                this.logger.log(`✅ Assinatura gratuita criada: ${subscription.id}`);
                yield this.prisma.billingAccount.create({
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
                yield this.prisma.serviceStatus.create({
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
                this.logger.log(`✅ Conta de billing e status de serviço criados para workspace: ${workspaceId}`);
                return subscription;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar assinatura gratuita: ${error.message}`);
                throw error;
            }
        });
    }
    convertFreeToPaidSubscription(workspaceId, stripeCustomerId, stripeSubscriptionId, newPriceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 Convertendo assinatura gratuita para paga: ${workspaceId}`);
            try {
                const existingSubscription = yield this.prisma.billingSubscription.findUnique({
                    where: { workspaceId },
                    include: { price: { include: { product: true } } },
                });
                if (!existingSubscription) {
                    throw new Error('Assinatura não encontrada');
                }
                const metadata = existingSubscription.metadata;
                if (!(metadata === null || metadata === void 0 ? void 0 : metadata.isFreePlan)) {
                    this.logger.log(`ℹ️ Assinatura não é gratuita, pulando conversão: ${workspaceId}`);
                    return existingSubscription;
                }
                this.logger.log(`🔄 Convertendo assinatura gratuita para paga...`);
                const updatedSubscription = yield this.prisma.billingSubscription.update({
                    where: { workspaceId },
                    data: {
                        priceId: newPriceId,
                        stripeSubscriptionId,
                        stripeCustomerId,
                        status: 'ACTIVE',
                        metadata: Object.assign(Object.assign({}, existingSubscription.metadata), { planType: 'paid', convertedFromFree: true, convertedAt: new Date().toISOString(), originalFreePlan: true }),
                    },
                });
                this.logger.log(`✅ Assinatura convertida com sucesso: ${updatedSubscription.id}`);
                this.logger.log(`💳 Stripe Customer ID: ${stripeCustomerId}`);
                this.logger.log(`🔗 Stripe Subscription ID: ${stripeSubscriptionId}`);
                return updatedSubscription;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao converter assinatura gratuita: ${error.message}`);
                throw error;
            }
        });
    }
    addAddonsToSubscription(subscriptionId, addonIds) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log('🔧 Adicionando addons à assinatura...');
            if (!this.stripe) {
                throw new Error('Stripe não configurado');
            }
            try {
                const subscription = yield this.prisma.billingSubscription.findUnique({
                    where: { id: subscriptionId },
                    include: { price: true },
                });
                if (!subscription) {
                    throw new Error('Assinatura não encontrada');
                }
                for (const addonId of addonIds) {
                    const addon = yield this.prisma.billingAddon.findUnique({
                        where: { id: addonId },
                    });
                    if (!addon) {
                        this.logger.warn(`⚠️ Addon não encontrado: ${addonId}`);
                        continue;
                    }
                    const price = yield this.stripe.prices.create({
                        unit_amount: Math.round(addon.price * 100),
                        currency: addon.currency.toLowerCase(),
                        recurring: {
                            interval: (_a = addon.interval) === null || _a === void 0 ? void 0 : _a.toLowerCase(),
                        },
                        product_data: {
                            name: addon.name,
                        },
                    });
                    if (subscription.stripeSubscriptionId) {
                        yield this.stripe.subscriptionItems.create({
                            subscription: subscription.stripeSubscriptionId,
                            price: price.id,
                        });
                    }
                    yield this.prisma.billingSubscriptionAddon.create({
                        data: {
                            subscriptionId,
                            addonId,
                            stripePriceId: price.id,
                        },
                    });
                }
                this.logger.log(`✅ Addons adicionados com sucesso`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao adicionar addons: ${error.message}`);
                throw error;
            }
        });
    }
    createMarketplaceProduct(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛒 Criando produto no marketplace...');
            try {
                const product = yield this.prisma.marketplaceProduct.create({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar produto: ${error.message}`);
                throw error;
            }
        });
    }
    processMarketplaceOrder(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛒 Processando compra no marketplace...');
            if (!this.stripe) {
                throw new Error('Stripe não configurado');
            }
            try {
                const product = yield this.prisma.marketplaceProduct.findUnique({
                    where: { id: data.productId },
                    include: { creator: true },
                });
                if (!product) {
                    throw new Error('Produto não encontrado');
                }
                const paymentIntent = yield this.stripe.paymentIntents.create({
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
                const order = yield this.prisma.marketplaceOrder.create({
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
                if (paymentIntent.status === 'succeeded') {
                    yield this.processMarketplaceSplit(order.id, product);
                }
                this.logger.log(`✅ Compra processada: ${order.id}`);
                return { order, paymentIntent };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar compra: ${error.message}`);
                throw error;
            }
        });
    }
    processMarketplaceSplit(orderId, product) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('💸 Processando split de pagamento...');
            try {
                const order = yield this.prisma.marketplaceOrder.findUnique({
                    where: { id: orderId },
                });
                if (!order) {
                    throw new Error('Ordem não encontrada');
                }
                const totalAmount = order.amount;
                const commissionAmount = totalAmount * product.commissionRate;
                const creatorAmount = totalAmount - commissionAmount;
                yield this.prisma.marketplaceTransaction.create({
                    data: {
                        orderId,
                        productId: product.id,
                        type: 'SALE',
                        amount: totalAmount,
                        currency: order.currency,
                        description: `Venda do produto ${product.name}`,
                    },
                });
                yield this.prisma.marketplaceTransaction.create({
                    data: {
                        orderId,
                        productId: product.id,
                        type: 'COMMISSION',
                        amount: commissionAmount,
                        currency: order.currency,
                        description: `Comissão da plataforma (${product.commissionRate * 100}%)`,
                    },
                });
                yield this.prisma.creatorPayout.create({
                    data: {
                        creatorId: product.creatorId,
                        amount: creatorAmount,
                        currency: order.currency,
                        description: `Payout pela venda de ${product.name}`,
                    },
                });
                yield this.prisma.marketplaceOrder.update({
                    where: { id: orderId },
                    data: {
                        status: 'COMPLETED',
                        paymentStatus: 'SUCCEEDED',
                    },
                });
                this.logger.log(`✅ Split processado: Criador recebeu ${creatorAmount}, Plataforma recebeu ${commissionAmount}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar split: ${error.message}`);
            }
        });
    }
    suspendServicesForNonPayment(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🔄 Suspendo serviços por inadimplência...');
            try {
                yield this.prisma.serviceStatus.update({
                    where: { workspaceId },
                    data: {
                        isSuspended: true,
                        suspendedAt: new Date(),
                        suspendedReason: 'Falha no pagamento da assinatura',
                        billingStatus: 'SUSPENDED',
                    },
                });
                yield this.prisma.billingAlert.create({
                    data: {
                        workspaceId,
                        serviceStatusId: (yield this.prisma.serviceStatus.findUnique({
                            where: { workspaceId },
                        })).id,
                        type: 'SERVICE_SUSPENDED',
                        title: 'Serviços Suspensos',
                        message: 'Seus serviços foram suspensos devido a falha no pagamento. Atualize seus dados de pagamento para reativar.',
                        severity: 'CRITICAL',
                    },
                });
                this.logger.log(`✅ Serviços suspensos para workspace: ${workspaceId}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao suspender serviços: ${error.message}`);
                throw error;
            }
        });
    }
    reactivateServices(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('✅ Reativando serviços...');
            try {
                yield this.prisma.serviceStatus.update({
                    where: { workspaceId },
                    data: {
                        isSuspended: false,
                        suspendedAt: null,
                        suspendedReason: null,
                        billingStatus: 'ACTIVE',
                    },
                });
                yield this.prisma.billingAlert.updateMany({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao reativar serviços: ${error.message}`);
                throw error;
            }
        });
    }
    getFinancialReport(workspaceId, startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📊 Gerando relatório financeiro...');
            try {
                const transactions = yield this.prisma.billingTransaction.findMany({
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
                const workspaceTransactions = transactions.filter((t) => { var _a; return ((_a = t.invoice.subscription) === null || _a === void 0 ? void 0 : _a.workspaceId) === workspaceId; });
                const marketplaceTransactions = yield this.prisma.marketplaceTransaction.findMany({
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
                this.logger.log(`✅ Relatório gerado: Receita total: ${totalRevenue}, Despesas: ${totalExpenses}`);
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
                        netRevenue: totalRevenue +
                            marketplaceRevenue -
                            (totalExpenses + marketplaceCommissions),
                    },
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao gerar relatório: ${error.message}`);
                throw error;
            }
        });
    }
    mapStripeStatus(status) {
        const statusMap = {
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
    mapInvoiceStatus(status) {
        const statusMap = {
            draft: 'DRAFT',
            open: 'OPEN',
            paid: 'PAID',
            void: 'VOID',
            uncollectible: 'UNCOLLECTIBLE',
        };
        return statusMap[status] || 'DRAFT';
    }
    mapPaymentStatus(invoiceStatus) {
        const statusMap = {
            draft: 'PENDING',
            open: 'PENDING',
            paid: 'SUCCEEDED',
            void: 'CANCELED',
            uncollectible: 'FAILED',
        };
        return statusMap[invoiceStatus] || 'PENDING';
    }
    createCheckoutSession(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.logger.log('🛒 Criando sessão de checkout no Stripe...');
            if (!this.stripe) {
                throw new Error('Stripe não configurado');
            }
            try {
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: data.workspaceId },
                    include: { createdBy: true },
                });
                if (!workspace) {
                    throw new Error('Workspace não encontrado');
                }
                const price = yield this.prisma.price.findUnique({
                    where: { id: data.priceId },
                    include: { product: true },
                });
                if (!price) {
                    throw new Error('Preço não encontrado');
                }
                let stripeCustomerId;
                const existingSubscription = yield this.prisma.billingSubscription.findUnique({
                    where: { workspaceId: data.workspaceId },
                });
                if (existingSubscription === null || existingSubscription === void 0 ? void 0 : existingSubscription.stripeCustomerId) {
                    try {
                        yield this.stripe.customers.retrieve(existingSubscription.stripeCustomerId);
                        stripeCustomerId = existingSubscription.stripeCustomerId;
                        this.logger.log(`✅ Customer existente encontrado: ${stripeCustomerId}`);
                    }
                    catch (customerError) {
                        this.logger.warn(`⚠️ Customer ${existingSubscription.stripeCustomerId} não existe no Stripe, criando novo...`);
                        const customer = yield this.stripe.customers.create({
                            email: data.customerEmail || ((_a = workspace.createdBy) === null || _a === void 0 ? void 0 : _a.email),
                            name: workspace.name,
                            metadata: {
                                workspaceId: data.workspaceId,
                            },
                        });
                        stripeCustomerId = customer.id;
                        yield this.prisma.billingSubscription.update({
                            where: { workspaceId: data.workspaceId },
                            data: { stripeCustomerId: customer.id },
                        });
                    }
                }
                else {
                    const customer = yield this.stripe.customers.create({
                        email: data.customerEmail || ((_b = workspace.createdBy) === null || _b === void 0 ? void 0 : _b.email),
                        name: workspace.name,
                        metadata: {
                            workspaceId: data.workspaceId,
                        },
                    });
                    stripeCustomerId = customer.id;
                    this.logger.log(`✅ Novo customer criado: ${stripeCustomerId}`);
                }
                if (!price.stripePriceId) {
                    throw new Error('Preço não está configurado no Stripe');
                }
                const isMockPrice = price.stripePriceId.includes('_seed_') ||
                    (price.stripePriceId.startsWith('price_') &&
                        !price.stripePriceId.startsWith('price_1')) ||
                    price.stripePriceId === 'price_plus_monthly' ||
                    price.stripePriceId === 'price_pro_monthly' ||
                    price.stripePriceId === 'price_pro_annual';
                if (isMockPrice) {
                    this.logger.warn(`⚠️ stripePriceId parece ser mock/seed: ${price.stripePriceId}`);
                    try {
                        let stripeProductId = price.product.stripeProductId;
                        const needsNewProduct = !stripeProductId ||
                            stripeProductId.includes('_seed_') ||
                            stripeProductId.startsWith('prod_Stg');
                        if (needsNewProduct) {
                            const stripeProduct = yield this.stripe.products.create({
                                name: price.product.name,
                                description: price.product.description || `Plano ${price.product.name}`,
                                metadata: {
                                    productId: price.product.id,
                                },
                            });
                            stripeProductId = stripeProduct.id;
                            yield this.prisma.product.update({
                                where: { id: price.product.id },
                                data: { stripeProductId: stripeProduct.id },
                            });
                            this.logger.log(`✅ Produto criado no Stripe: ${stripeProduct.id}`);
                        }
                        const stripePrice = yield this.stripe.prices.create({
                            unit_amount: price.unitAmount,
                            currency: price.currency.toLowerCase(),
                            recurring: price.recurring,
                            product: stripeProductId || undefined,
                            metadata: {
                                priceId: price.id,
                                productId: price.product.id,
                            },
                        });
                        yield this.prisma.price.update({
                            where: { id: price.id },
                            data: { stripePriceId: stripePrice.id },
                        });
                        this.logger.log(`✅ Preço real criado no Stripe: ${stripePrice.id}`);
                        price.stripePriceId = stripePrice.id;
                    }
                    catch (priceError) {
                        this.logger.error(`❌ Erro ao criar preço no Stripe: ${priceError.message}`);
                        throw new Error(`Erro ao configurar preço no Stripe: ${priceError.message}`);
                    }
                }
                else {
                    try {
                        yield this.stripe.prices.retrieve(price.stripePriceId);
                        this.logger.log(`✅ Preço existente verificado: ${price.stripePriceId}`);
                    }
                    catch (priceError) {
                        this.logger.warn(`⚠️ Preço ${price.stripePriceId} não existe no Stripe, criando...`);
                        let stripeProductId = price.product.stripeProductId;
                        const needsNewProduct = !stripeProductId ||
                            stripeProductId.includes('_seed_') ||
                            stripeProductId.startsWith('prod_Stg');
                        if (needsNewProduct) {
                            const stripeProduct = yield this.stripe.products.create({
                                name: price.product.name,
                                description: price.product.description || `Plano ${price.product.name}`,
                                metadata: {
                                    productId: price.product.id,
                                },
                            });
                            stripeProductId = stripeProduct.id;
                            yield this.prisma.product.update({
                                where: { id: price.product.id },
                                data: { stripeProductId: stripeProduct.id },
                            });
                        }
                        const stripePrice = yield this.stripe.prices.create({
                            unit_amount: price.unitAmount,
                            currency: price.currency.toLowerCase(),
                            recurring: price.recurring,
                            product: stripeProductId || undefined,
                            metadata: {
                                priceId: price.id,
                                productId: price.product.id,
                            },
                        });
                        yield this.prisma.price.update({
                            where: { id: price.id },
                            data: { stripePriceId: stripePrice.id },
                        });
                        this.logger.log(`✅ Preço criado após verificação: ${stripePrice.id}`);
                        price.stripePriceId = stripePrice.id;
                    }
                }
                const isRecurring = price.type === 'RECURRING' ||
                    (price.recurring && typeof price.recurring === 'object');
                const checkoutMode = isRecurring ? 'subscription' : 'payment';
                this.logger.log(`🛒 Criando checkout em modo: ${checkoutMode} (recurring: ${isRecurring})`);
                const checkoutParams = {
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
                if (checkoutMode === 'payment') {
                    checkoutParams.payment_intent_data = {
                        setup_future_usage: 'off_session',
                    };
                }
                else {
                    if (!checkoutParams.subscription_data) {
                        checkoutParams.subscription_data = {};
                    }
                    checkoutParams.subscription_data.metadata = {
                        workspaceId: data.workspaceId,
                        priceId: data.priceId,
                    };
                }
                const session = yield this.stripe.checkout.sessions.create(checkoutParams);
                return {
                    id: session.id,
                    url: session.url,
                    status: session.status,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro no Stripe: ${error.message}`);
                throw error;
            }
        });
    }
    handleStripeWebhook(event) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔔 Processando webhook: ${event.type}`);
            try {
                switch (event.type) {
                    case 'checkout.session.completed':
                        yield this.handleCheckoutSessionCompleted(event.data.object);
                        break;
                    case 'customer.subscription.created':
                        yield this.handleSubscriptionCreated(event.data.object);
                        break;
                    case 'invoice.created':
                        yield this.handleInvoiceCreated(event.data.object);
                        break;
                    case 'invoice.finalized':
                        yield this.handleInvoiceFinalized(event.data.object);
                        break;
                    case 'invoice.updated':
                        yield this.handleInvoiceUpdated(event.data.object);
                        break;
                    case 'invoice.payment_succeeded':
                        yield this.handleInvoicePaymentSucceeded(event.data.object);
                        break;
                    case 'invoice.payment_failed':
                        yield this.handleInvoicePaymentFailed(event.data.object);
                        break;
                    case 'customer.subscription.updated':
                        if (event.data.object.cancel_at_period_end) {
                            this.logger.log('📅 Cancelamento agendado detectado');
                            yield this.handleSubscriptionCancellationScheduled(event.data.object);
                        }
                        else {
                            yield this.handleSubscriptionUpdated(event.data.object);
                        }
                        break;
                    case 'payment_method.attached':
                        yield this.handlePaymentMethodAttached(event.data.object);
                        break;
                    case 'customer.subscription.deleted':
                        yield this.handleSubscriptionDeleted(event.data.object);
                        break;
                    case 'invoice.paid':
                        yield this.handleInvoicePaid(event.data.object);
                        break;
                    case 'invoice_payment.paid':
                        yield this.handleInvoicePaymentPaid(event.data.object);
                        break;
                    case 'charge.succeeded':
                        yield this.handleChargeSucceeded(event.data.object);
                        break;
                    case 'payment_intent.succeeded':
                        yield this.handlePaymentIntentSucceeded(event.data.object);
                        break;
                    case 'payment_intent.created':
                        yield this.handlePaymentIntentCreated(event.data.object);
                        break;
                    case 'invoiceitem.created':
                        yield this.handleInvoiceItemCreated(event.data.object);
                        break;
                    default:
                        this.logger.log(`🔔 Evento não tratado: ${event.type}`);
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar webhook: ${error.message}`);
                throw error;
            }
        });
    }
    handlePaymentMethodAttached(paymentMethod) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            this.logger.log(`💳 Processando método de pagamento anexado: ${paymentMethod.id}`);
            try {
                const customerId = paymentMethod.customer;
                if (!customerId) {
                    this.logger.warn('⚠️ Customer ID não encontrado no método de pagamento');
                    return;
                }
                const customer = yield this.prisma.stripeCustomer.findUnique({
                    where: { stripeCustomerId: customerId },
                });
                if (!customer) {
                    this.logger.warn(`⚠️ Customer não encontrado no banco: ${customerId}`);
                    return;
                }
                const existingMethod = yield this.prisma.stripePaymentMethod.findFirst({
                    where: {
                        stripePaymentMethodId: paymentMethod.id,
                        customerId: customer.id,
                    },
                });
                if (existingMethod) {
                    this.logger.log(`ℹ️ Método de pagamento já existe: ${paymentMethod.id}`);
                    return;
                }
                const newMethod = yield this.prisma.stripePaymentMethod.create({
                    data: {
                        stripePaymentMethodId: paymentMethod.id,
                        customerId: customer.id,
                        type: paymentMethod.type,
                        cardBrand: (_a = paymentMethod.card) === null || _a === void 0 ? void 0 : _a.brand,
                        cardLast4: (_b = paymentMethod.card) === null || _b === void 0 ? void 0 : _b.last4,
                        cardExpMonth: (_c = paymentMethod.card) === null || _c === void 0 ? void 0 : _c.exp_month,
                        cardExpYear: (_d = paymentMethod.card) === null || _d === void 0 ? void 0 : _d.exp_year,
                        isDefault: false,
                        metadata: paymentMethod.metadata || {},
                    },
                    include: {
                        customer: true,
                    },
                });
                this.logger.log(`✅ Método de pagamento criado: ${newMethod.id}`);
                const allMethods = yield this.prisma.stripePaymentMethod.findMany({
                    where: { customerId: customer.id },
                });
                if (allMethods.length === 1) {
                    yield this.prisma.stripePaymentMethod.update({
                        where: { id: newMethod.id },
                        data: { isDefault: true },
                    });
                    this.logger.log(`✅ Único método definido como padrão: ${newMethod.id}`);
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar método de pagamento anexado: ${error.message}`);
                throw error;
            }
        });
    }
    handleCheckoutSessionCompleted(session) {
        return __awaiter(this, void 0, void 0, function* () {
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
            this.logger.log(`🔍 ProcessandoWorkspace: ${workspaceId}, Preço: ${priceId}`);
            if (session.mode === 'subscription') {
                this.logger.log('📝 Modo assinatura detectado, criando registro...');
                let subscription;
                if (session.subscription.startsWith('sub_test_')) {
                    this.logger.log('🧪 Assinatura de teste detectada, usando dados mock...');
                    const now = Math.floor(Date.now() / 1000);
                    subscription = {
                        id: session.subscription,
                        customer: `cus_test_${Date.now()}`,
                        current_period_start: now,
                        current_period_end: now + 30 * 24 * 60 * 60,
                        trial_start: null,
                        trial_end: null,
                    };
                }
                else {
                    subscription = yield this.stripe.subscriptions.retrieve(session.subscription);
                }
                this.logger.log(`✅ Assinatura obtida: ${subscription.id}`);
                this.logger.log(`🔍 Subscription data:`, JSON.stringify(subscription, null, 2));
                const currentPeriodStart = subscription.current_period_start
                    ? new Date(subscription.current_period_start * 1000)
                    : new Date();
                const currentPeriodEnd = subscription.current_period_end
                    ? new Date(subscription.current_period_end * 1000)
                    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
                this.logger.log(`🔍 Converted dates:`, {
                    currentPeriodStart: currentPeriodStart.toISOString(),
                    currentPeriodEnd: currentPeriodEnd.toISOString(),
                });
                const stripeCustomerId = subscription.customer;
                this.logger.log(`🔍 Processando Stripe Customer: ${stripeCustomerId}`);
                try {
                    yield this.createOrUpdateStripeCustomer({
                        stripeCustomerId,
                        workspaceId,
                    });
                }
                catch (customerError) {
                    this.logger.error(`❌ Erro ao processar StripeCustomer: ${customerError.message}`);
                }
                const existingSubscription = yield this.prisma.billingSubscription.findUnique({
                    where: { workspaceId },
                    include: { price: { include: { product: true } } },
                });
                let billingSubscription;
                const metadata = existingSubscription === null || existingSubscription === void 0 ? void 0 : existingSubscription.metadata;
                if (metadata === null || metadata === void 0 ? void 0 : metadata.isFreePlan) {
                    this.logger.log(`🔄 Detectada conversão de plano gratuito para pago: ${workspaceId}`);
                    billingSubscription = yield this.convertFreeToPaidSubscription(workspaceId, subscription.customer, subscription.id, priceId);
                }
                else {
                    billingSubscription = yield this.prisma.billingSubscription.upsert({
                        where: { workspaceId },
                        create: {
                            workspaceId,
                            priceId,
                            stripeSubscriptionId: subscription.id,
                            stripeCustomerId: subscription.customer,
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
                this.logger.log(`✅ Assinatura salva no banco: ${billingSubscription.id}`);
                const billingAccount = yield this.prisma.billingAccount.upsert({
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
                yield this.reactivateServices(workspaceId);
                this.logger.log(`✅ Serviços reativados para workspace: ${workspaceId}`);
                try {
                    yield this.syncPaymentMethodsFromStripe(stripeCustomerId, workspaceId);
                    this.logger.log(`🔄 Métodos de pagamento sincronizados após checkout para workspace: ${workspaceId}`);
                }
                catch (syncError) {
                    this.logger.warn(`⚠️ Erro ao sincronizar métodos de pagamento após checkout: ${syncError.message}`);
                }
                this.logger.log(`🎉 Webhook processado completamente para workspace: ${workspaceId}`);
            }
            else {
                this.logger.log(`ℹ️ Modo não é assinatura (${session.mode}), pulando criação de registro`);
            }
        });
    }
    handleSubscriptionCreated(subscription) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            this.logger.log(`🆕 Nova assinatura criada: ${subscription.id}`);
            this.logger.log(`🔍 Customer ID: ${subscription.customer}`);
            try {
                const stripeCustomerId = subscription.customer;
                const workspaceId = (_a = subscription.metadata) === null || _a === void 0 ? void 0 : _a.workspaceId;
                if (!workspaceId) {
                    this.logger.warn(`⚠️ Assinatura sem workspaceId nos metadados: ${subscription.id}`);
                    return;
                }
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: workspaceId },
                    include: { createdBy: true },
                });
                if (!workspace) {
                    this.logger.warn(`⚠️ Workspace não encontrado: ${workspaceId}`);
                    return;
                }
                const existingCustomer = yield this.prisma.stripeCustomer.findUnique({
                    where: { stripeCustomerId },
                });
                if (!existingCustomer) {
                    this.logger.warn(`⚠️ StripeCustomer não encontrado: ${stripeCustomerId} - deveria ter sido criado pelo checkout.session.completed`);
                    return;
                }
                else {
                    this.logger.log(`✅ StripeCustomer encontrado: ${stripeCustomerId}`);
                }
                if ((_b = subscription.metadata) === null || _b === void 0 ? void 0 : _b.workspaceId) {
                    const existingSubscription = yield this.prisma.billingSubscription.findUnique({
                        where: { workspaceId: subscription.metadata.workspaceId },
                        include: { price: { include: { product: true } } },
                    });
                    const metadata = existingSubscription === null || existingSubscription === void 0 ? void 0 : existingSubscription.metadata;
                    if (metadata === null || metadata === void 0 ? void 0 : metadata.isFreePlan) {
                        this.logger.log(`🔄 Detectada conversão de plano gratuito via webhook: ${workspaceId}`);
                        const priceId = (_c = subscription.metadata) === null || _c === void 0 ? void 0 : _c.priceId;
                        if (priceId) {
                            yield this.convertFreeToPaidSubscription(subscription.metadata.workspaceId, subscription.customer, subscription.id, priceId);
                        }
                    }
                }
                this.logger.log(`🎉 Webhook customer.subscription.created processado para workspace: ${workspaceId}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar customer.subscription.created: ${error.message}`);
            }
        });
    }
    handleInvoiceCreated(invoice) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g;
            this.logger.log(`📄 Invoice criado: ${invoice.id}`);
            try {
                const subscriptionId = typeof invoice.subscription === 'string'
                    ? invoice.subscription
                    : (_a = invoice.subscription) === null || _a === void 0 ? void 0 : _a.id;
                if (!subscriptionId) {
                    this.logger.warn(`⚠️ Invoice sem assinatura: ${invoice.id}`);
                    return;
                }
                let subscription = yield this.prisma.billingSubscription.findUnique({
                    where: { stripeSubscriptionId: subscriptionId },
                });
                if (!subscription) {
                    this.logger.warn(`⚠️ Assinatura não encontrada para invoice: ${subscriptionId}, aguardando criação...`);
                    yield new Promise((resolve) => setTimeout(resolve, 2000));
                    subscription = yield this.prisma.billingSubscription.findUnique({
                        where: { stripeSubscriptionId: subscriptionId },
                    });
                    if (!subscription) {
                        this.logger.warn(`⚠️ Assinatura ainda não encontrada após aguardar, pulando invoice: ${subscriptionId}`);
                        return;
                    }
                    this.logger.log(`✅ Assinatura encontrada após aguardar: ${subscription.id}`);
                }
                yield this.prisma.billingInvoice.upsert({
                    where: { stripeInvoiceId: invoice.id },
                    create: {
                        subscriptionId: subscription.id,
                        stripeInvoiceId: invoice.id,
                        amountDue: invoice.amount_due || 0,
                        amountPaid: invoice.amount_paid || 0,
                        currency: ((_b = invoice.currency) === null || _b === void 0 ? void 0 : _b.toUpperCase()) || 'USD',
                        status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
                        paymentStatus: this.mapPaymentStatus(invoice.status || 'DRAFT'),
                        billingReason: invoice.billing_reason || null,
                        invoicePdf: invoice.invoice_pdf || null,
                        hostedInvoiceUrl: invoice.hosted_invoice_url || null,
                        paymentIntent: typeof invoice.payment_intent === 'string'
                            ? invoice.payment_intent
                            : ((_c = invoice.payment_intent) === null || _c === void 0 ? void 0 : _c.id) || null,
                        dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
                        paidAt: ((_d = invoice.status_transitions) === null || _d === void 0 ? void 0 : _d.paid_at)
                            ? new Date(invoice.status_transitions.paid_at * 1000)
                            : null,
                        metadata: {
                            stripeData: {
                                number: invoice.number || null,
                                customer: typeof invoice.customer === 'string'
                                    ? invoice.customer
                                    : ((_e = invoice.customer) === null || _e === void 0 ? void 0 : _e.id) || null,
                                subscription: subscriptionId,
                                created: invoice.created,
                            },
                        },
                    },
                    update: {
                        amountDue: invoice.amount_due || 0,
                        amountPaid: invoice.amount_paid || 0,
                        status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
                        paymentStatus: this.mapPaymentStatus(invoice.status || 'DRAFT'),
                        billingReason: invoice.billing_reason || null,
                        invoicePdf: invoice.invoice_pdf || null,
                        hostedInvoiceUrl: invoice.hosted_invoice_url || null,
                        paymentIntent: typeof invoice.payment_intent === 'string'
                            ? invoice.payment_intent
                            : ((_f = invoice.payment_intent) === null || _f === void 0 ? void 0 : _f.id) || null,
                        dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
                        paidAt: ((_g = invoice.status_transitions) === null || _g === void 0 ? void 0 : _g.paid_at)
                            ? new Date(invoice.status_transitions.paid_at * 1000)
                            : null,
                    },
                });
                this.logger.log(`✅ Invoice salvo no banco: ${invoice.id}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar invoice criado: ${error.message}`);
                throw error;
            }
        });
    }
    handleInvoiceFinalized(invoice) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📋 Invoice finalizado: ${invoice.id}`);
            try {
                const existingInvoice = yield this.prisma.billingInvoice.findUnique({
                    where: { stripeInvoiceId: invoice.id },
                });
                if (existingInvoice) {
                    yield this.prisma.billingInvoice.update({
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
                }
                else {
                    yield this.handleInvoiceCreated(invoice);
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar invoice finalizado: ${error.message}`);
                throw error;
            }
        });
    }
    handleInvoiceUpdated(invoice) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.logger.log(`📝 Invoice atualizado: ${invoice.id}`);
            try {
                const existingInvoice = yield this.prisma.billingInvoice.findUnique({
                    where: { stripeInvoiceId: invoice.id },
                });
                if (existingInvoice) {
                    yield this.prisma.billingInvoice.update({
                        where: { id: existingInvoice.id },
                        data: {
                            amountDue: invoice.amount_due || 0,
                            amountPaid: invoice.amount_paid || 0,
                            status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
                            paymentStatus: this.mapPaymentStatus(invoice.status || 'DRAFT'),
                            billingReason: invoice.billing_reason || null,
                            invoicePdf: invoice.invoice_pdf || null,
                            hostedInvoiceUrl: invoice.hosted_invoice_url || null,
                            paymentIntent: typeof invoice.payment_intent === 'string'
                                ? invoice.payment_intent
                                : ((_a = invoice.payment_intent) === null || _a === void 0 ? void 0 : _a.id) || null,
                            dueDate: invoice.due_date
                                ? new Date(invoice.due_date * 1000)
                                : null,
                            paidAt: ((_b = invoice.status_transitions) === null || _b === void 0 ? void 0 : _b.paid_at)
                                ? new Date(invoice.status_transitions.paid_at * 1000)
                                : null,
                        },
                    });
                    this.logger.log(`✅ Invoice atualizado: ${invoice.id}`);
                }
                else {
                    yield this.handleInvoiceCreated(invoice);
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar invoice atualizado: ${error.message}`);
                throw error;
            }
        });
    }
    handleInvoicePaymentSucceeded(invoice) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            this.logger.log(`💳 Pagamento de invoice bem-sucedido: ${invoice.id}`);
            try {
                const subscriptionId = typeof invoice.subscription === 'string'
                    ? invoice.subscription
                    : (_a = invoice.subscription) === null || _a === void 0 ? void 0 : _a.id;
                if (!subscriptionId) {
                    this.logger.warn(`⚠️ Invoice sem assinatura: ${invoice.id}`);
                    return;
                }
                const subscription = yield this.prisma.billingSubscription.findUnique({
                    where: { stripeSubscriptionId: subscriptionId },
                });
                if (!subscription) {
                    this.logger.warn(`⚠️ Assinatura não encontrada para invoice: ${subscriptionId}`);
                    return;
                }
                const billingInvoice = yield this.prisma.billingInvoice.upsert({
                    where: { stripeInvoiceId: invoice.id },
                    create: {
                        subscriptionId: subscription.id,
                        stripeInvoiceId: invoice.id,
                        amountDue: invoice.amount_due || 0,
                        amountPaid: invoice.amount_paid || 0,
                        currency: ((_b = invoice.currency) === null || _b === void 0 ? void 0 : _b.toUpperCase()) || 'USD',
                        status: 'PAID',
                        paymentStatus: 'SUCCEEDED',
                        billingReason: invoice.billing_reason || null,
                        invoicePdf: invoice.invoice_pdf || null,
                        hostedInvoiceUrl: invoice.hosted_invoice_url || null,
                        paymentIntent: typeof invoice.payment_intent === 'string'
                            ? invoice.payment_intent
                            : ((_c = invoice.payment_intent) === null || _c === void 0 ? void 0 : _c.id) || null,
                        dueDate: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
                        paidAt: new Date(),
                        metadata: {
                            stripeData: {
                                number: invoice.number || null,
                                customer: typeof invoice.customer === 'string'
                                    ? invoice.customer
                                    : ((_d = invoice.customer) === null || _d === void 0 ? void 0 : _d.id) || null,
                                subscription: subscriptionId,
                                created: invoice.created,
                            },
                        },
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
                yield this.prisma.serviceStatus.upsert({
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
                try {
                    if (subscription.stripeCustomerId) {
                        const customer = yield this.prisma.stripeCustomer.findUnique({
                            where: { stripeCustomerId: subscription.stripeCustomerId },
                        });
                        if (customer) {
                            yield this.syncPaymentMethodsFromStripe(customer.stripeCustomerId, subscription.workspaceId);
                            this.logger.log(`🔄 Métodos de pagamento sincronizados para workspace: ${subscription.workspaceId}`);
                        }
                    }
                }
                catch (syncError) {
                    this.logger.warn(`⚠️ Erro ao sincronizar métodos de pagamento: ${syncError.message}`);
                }
                this.logger.log(`✅ Pagamento de invoice processado: ${invoice.id}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar pagamento de invoice: ${error.message}`);
                throw error;
            }
        });
    }
    handleInvoicePaymentFailed(invoice) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log(`❌ Pagamento de invoice falhou: ${invoice.id}`);
            try {
                const subscriptionId = typeof invoice.subscription === 'string'
                    ? invoice.subscription
                    : (_a = invoice.subscription) === null || _a === void 0 ? void 0 : _a.id;
                if (!subscriptionId) {
                    this.logger.warn(`⚠️ Invoice sem assinatura: ${invoice.id}`);
                    return;
                }
                const subscription = yield this.prisma.billingSubscription.findUnique({
                    where: { stripeSubscriptionId: subscriptionId },
                });
                if (!subscription) {
                    this.logger.warn(`⚠️ Assinatura não encontrada para invoice: ${subscriptionId}`);
                    return;
                }
                const existingInvoice = yield this.prisma.billingInvoice.findUnique({
                    where: { stripeInvoiceId: invoice.id },
                });
                if (existingInvoice) {
                    yield this.prisma.billingInvoice.update({
                        where: { id: existingInvoice.id },
                        data: {
                            status: this.mapInvoiceStatus(invoice.status || 'DRAFT'),
                            paymentStatus: 'FAILED',
                        },
                    });
                }
                yield this.prisma.billingAlert.create({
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
                this.logger.log(`⚠️ Alerta de pagamento falhou criado para workspace: ${subscription.workspaceId}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar falha de pagamento: ${error.message}`);
                throw error;
            }
        });
    }
    handleSubscriptionUpdated(subscription) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log('🔄 Assinatura atualizada');
            this.logger.log(`🔍 Subscription ID: ${subscription.id}`);
            this.logger.log(`🔍 Status: ${subscription.status}`);
            this.logger.log(`🔍 Items count: ${subscription.items.data.length}`);
            const billingSubscription = yield this.prisma.billingSubscription.findUnique({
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
                const subscriptionItem = subscription.items.data[0];
                const stripePriceId = subscriptionItem.price.id;
                this.logger.log(`💰 Preço atual no Stripe: ${stripePriceId}`);
                this.logger.log(`💰 Preço atual no banco: ${billingSubscription.price.stripePriceId}`);
                let newPriceId = billingSubscription.priceId;
                let priceChanged = false;
                let newPrice = null;
                if (billingSubscription.price.stripePriceId !== stripePriceId) {
                    this.logger.log('🔄 Preço mudou! Buscando novo preço...');
                    priceChanged = true;
                    newPrice = yield this.prisma.price.findFirst({
                        where: { stripePriceId },
                        include: { product: true },
                    });
                    if (newPrice) {
                        this.logger.log(`✅ Novo preço encontrado: ${newPrice.product.name} (${newPrice.stripePriceId})`);
                        this.logger.log(`📈 Mudança de plano: ${billingSubscription.price.product.name} → ${newPrice.product.name}`);
                        newPriceId = newPrice.id;
                    }
                    else {
                        this.logger.warn(`⚠️ Preço ${stripePriceId} não encontrado no banco`);
                        try {
                            const stripePrice = yield this.stripe.prices.retrieve(stripePriceId, {
                                expand: ['product'],
                            });
                            this.logger.log(`🔍 Preço obtido do Stripe: ${stripePrice.id} - Produto: ${stripePrice.product.name}`);
                            let product = yield this.prisma.product.findFirst({
                                where: { stripeProductId: stripePrice.product.id },
                            });
                            if (!product) {
                                product = yield this.prisma.product.create({
                                    data: {
                                        name: stripePrice.product.name,
                                        slug: stripePrice.product.name
                                            .toLowerCase()
                                            .replace(/\s+/g, '-'),
                                        description: stripePrice.product.description ||
                                            `Plano ${stripePrice.product.name}`,
                                        stripeProductId: stripePrice.product.id,
                                        active: stripePrice.product.active,
                                        limits: {},
                                    },
                                });
                                this.logger.log(`✅ Produto criado: ${product.name} (${product.id})`);
                            }
                            const newPrice = yield this.prisma.price.create({
                                data: {
                                    productId: product.id,
                                    stripePriceId: stripePrice.id,
                                    unitAmount: stripePrice.unit_amount || 0,
                                    unitAmountDecimal: (stripePrice.unit_amount || 0).toString(),
                                    currency: stripePrice.currency.toUpperCase(),
                                    type: stripePrice.type === 'recurring' ? 'RECURRING' : 'ONE_TIME',
                                    recurring: stripePrice.recurring
                                        ? {
                                            interval: stripePrice.recurring.interval,
                                            interval_count: stripePrice.recurring.interval_count,
                                            trial_period_days: stripePrice.recurring.trial_period_days,
                                        }
                                        : null,
                                    active: stripePrice.active,
                                },
                            });
                            newPriceId = newPrice.id;
                            this.logger.log(`✅ Preço criado automaticamente: ${newPrice.id}`);
                        }
                        catch (createError) {
                            this.logger.error(`❌ Erro ao criar preço automaticamente: ${createError.message}`);
                        }
                    }
                }
                let changeType = null;
                let isUpgrade = false;
                let isDowngrade = false;
                if (priceChanged && newPrice) {
                    const currentPrice = billingSubscription.price.unitAmount || 0;
                    const newPriceAmount = newPrice.unitAmount || 0;
                    isUpgrade = newPriceAmount > currentPrice;
                    isDowngrade = newPriceAmount < currentPrice;
                    changeType = isUpgrade
                        ? 'UPGRADE'
                        : isDowngrade
                            ? 'DOWNGRADE'
                            : 'SAME_PRICE';
                    this.logger.log(`💰 Análise de preços: Atual: ${currentPrice} → Novo: ${newPriceAmount}`);
                    this.logger.log(`📈 Tipo de mudança: ${changeType}`);
                    if (billingSubscription.price.stripePriceId === stripePriceId) {
                        this.logger.log('✅ Mudança já aplicada pelo Stripe - pulando aplicação duplicada');
                        this.logger.log(`🔍 Preço atual no banco: ${billingSubscription.price.stripePriceId}`);
                        this.logger.log(`🔍 Preço atual no Stripe: ${stripePriceId}`);
                        return;
                    }
                    this.logger.log('🔄 Aplicando mudança de plano...');
                    if (isUpgrade) {
                        try {
                            if (subscription.id && this.stripe) {
                                yield this.stripe.subscriptions.update(subscription.id, {
                                    items: [
                                        {
                                            id: subscriptionItem.id,
                                            price: stripePriceId,
                                        },
                                    ],
                                    proration_behavior: 'create_prorations',
                                    billing_cycle_anchor: 'now',
                                });
                                this.logger.log(`✅ UPGRADE aplicado imediatamente no Stripe: ${subscription.id}`);
                            }
                        }
                        catch (stripeError) {
                            this.logger.error(`❌ Erro ao aplicar upgrade no Stripe: ${stripeError.message}`);
                        }
                    }
                    else if (isDowngrade) {
                        try {
                            if (subscription.id && this.stripe) {
                                yield this.stripe.subscriptions.update(subscription.id, {
                                    items: [
                                        {
                                            id: subscriptionItem.id,
                                            price: stripePriceId,
                                        },
                                    ],
                                    proration_behavior: 'none',
                                });
                                this.logger.log(`📅 DOWNGRADE agendado para o próximo ciclo: ${subscription.id}`);
                                this.logger.log(`📅 O Stripe automaticamente aplicará no final do período atual`);
                            }
                        }
                        catch (stripeError) {
                            this.logger.error(`❌ Erro ao agendar downgrade no Stripe: ${stripeError.message}`);
                        }
                    }
                }
                const updatedSubscription = yield this.prisma.billingSubscription.update({
                    where: { id: billingSubscription.id },
                    data: {
                        priceId: newPriceId,
                        status: this.mapStripeSubscriptionStatus(subscription.status),
                        currentPeriodStart: new Date(subscription.current_period_start * 1000),
                        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
                        cancelAtPeriodEnd: subscription.cancel_at_period_end,
                        metadata: Object.assign(Object.assign({}, billingSubscription.metadata), { lastWebhookUpdate: new Date().toISOString(), stripeSubscriptionStatus: subscription.status, priceChanged: priceChanged, previousPriceId: priceChanged
                                ? billingSubscription.priceId
                                : undefined, changeType: changeType, appliedAt: priceChanged ? new Date().toISOString() : undefined, prorationApplied: priceChanged && isUpgrade, downgradeScheduled: priceChanged && isDowngrade }),
                    },
                });
                if (priceChanged && (isUpgrade || isDowngrade)) {
                    if (isUpgrade) {
                        yield this.reactivateServices(billingSubscription.workspaceId);
                        yield this.prisma.billingAlert.create({
                            data: {
                                workspaceId: billingSubscription.workspaceId,
                                type: 'PAYMENT_SUCCEEDED',
                                title: 'Plano Atualizado',
                                message: 'Seu plano foi atualizado com sucesso. As novas funcionalidades já estão disponíveis.',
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
                        this.logger.log(`🎉 UPGRADE aplicado IMEDIATAMENTE para workspace: ${billingSubscription.workspaceId}`);
                    }
                    else if (isDowngrade) {
                        const currentPeriodEnd = new Date(subscription.current_period_end * 1000);
                        yield this.prisma.billingAlert.create({
                            data: {
                                workspaceId: billingSubscription.workspaceId,
                                type: 'SUBSCRIPTION_DOWNGRADE_SCHEDULED',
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
                        this.logger.log(`📅 DOWNGRADE agendado para ${currentPeriodEnd.toISOString()} - workspace: ${billingSubscription.workspaceId}`);
                    }
                }
                if (priceChanged && isDowngrade) {
                    if (billingSubscription.price.stripePriceId !== stripePriceId) {
                        this.logger.log('📅 Downgrade agendado sendo efetivado...');
                        yield this.handleSubscriptionDowngradeEffective(subscription);
                    }
                }
                if (subscription.status === 'active') {
                    yield this.reactivateServices(billingSubscription.workspaceId);
                }
                try {
                    const customer = yield this.prisma.stripeCustomer.findUnique({
                        where: { stripeCustomerId: subscription.customer },
                    });
                    if (customer) {
                        yield this.syncPaymentMethodsFromStripe(customer.stripeCustomerId, billingSubscription.workspaceId);
                        this.logger.log(`🔄 Métodos de pagamento sincronizados após atualização de plano para workspace: ${billingSubscription.workspaceId}`);
                    }
                }
                catch (syncError) {
                    this.logger.warn(`⚠️ Erro ao sincronizar métodos de pagamento após atualização de plano: ${syncError.message}`);
                }
                this.logger.log('✅ Assinatura atualizada com sucesso');
            }
            else {
                this.logger.warn(`⚠️ Assinatura ${subscription.id} não encontrada no banco`);
                try {
                    this.logger.log('🔍 Tentando criar assinatura ausente...');
                    const workspaceId = (_a = subscription.metadata) === null || _a === void 0 ? void 0 : _a.workspaceId;
                    if (workspaceId) {
                        const workspace = yield this.prisma.workspace.findUnique({
                            where: { id: workspaceId },
                        });
                        if (workspace) {
                            const subscriptionItem = subscription.items.data[0];
                            const stripePriceId = subscriptionItem.price.id;
                            let price = yield this.prisma.price.findFirst({
                                where: { stripePriceId },
                            });
                            if (price) {
                                yield this.prisma.billingSubscription.create({
                                    data: {
                                        workspaceId,
                                        priceId: price.id,
                                        stripeSubscriptionId: subscription.id,
                                        stripeCustomerId: subscription.customer,
                                        status: this.mapStripeSubscriptionStatus(subscription.status),
                                        currentPeriodStart: new Date(subscription.current_period_start * 1000),
                                        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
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
                                this.logger.log(`✅ Assinatura criada automaticamente para workspace: ${workspaceId}`);
                            }
                        }
                    }
                }
                catch (createError) {
                    this.logger.error(`❌ Erro ao criar assinatura ausente: ${createError.message}`);
                }
            }
        });
    }
    handleSubscriptionDeleted(subscription) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🗑️ Assinatura deletada - movendo para plano FREE');
            this.logger.log(`🔍 Subscription ID: ${subscription.id}`);
            this.logger.log(`🔍 Cancel at period end: ${subscription.cancel_at_period_end}`);
            const billingSubscription = yield this.prisma.billingSubscription.findUnique({
                where: { stripeSubscriptionId: subscription.id },
                include: { workspace: true },
            });
            if (billingSubscription) {
                const freePrice = yield this.prisma.price.findFirst({
                    where: {
                        unitAmount: 0,
                        active: true,
                    },
                    include: { product: true },
                });
                if (!freePrice) {
                    this.logger.error('❌ Plano FREE não encontrado no sistema - suspendo serviços como fallback');
                    yield this.prisma.serviceStatus.update({
                        where: { workspaceId: billingSubscription.workspaceId },
                        data: {
                            isSuspended: true,
                            suspendedAt: new Date(),
                            suspendedReason: 'Assinatura cancelada - plano FREE não encontrado',
                        },
                    });
                    return;
                }
                yield this.prisma.billingSubscription.update({
                    where: { id: billingSubscription.id },
                    data: {
                        priceId: freePrice.id,
                        status: 'ACTIVE',
                        canceledAt: new Date(),
                        metadata: Object.assign(Object.assign({}, billingSubscription.metadata), { migratedToFree: true, migrationDate: new Date().toISOString(), previousPlan: billingSubscription.priceId, migrationReason: 'Cancelamento - migração para plano gratuito' }),
                    },
                });
                yield this.prisma.serviceStatus.update({
                    where: { workspaceId: billingSubscription.workspaceId },
                    data: {
                        isSuspended: false,
                        subscriptionStatus: 'ACTIVE',
                        billingStatus: 'ACTIVE',
                        metadata: {
                            currentPlan: 'FREE',
                            migratedFrom: billingSubscription.priceId,
                            migrationDate: new Date().toISOString(),
                        },
                    },
                });
                yield this.prisma.billingAlert.create({
                    data: {
                        workspaceId: billingSubscription.workspaceId,
                        type: 'SUBSCRIPTION_MIGRATED',
                        title: 'Migrado para Plano Gratuito',
                        message: 'Sua assinatura foi cancelada e você foi migrado para o plano gratuito. Algumas funcionalidades podem ter limitações.',
                        severity: 'INFO',
                        isResolved: false,
                        metadata: {
                            previousPlan: billingSubscription.priceId,
                            newPlan: 'FREE',
                            migrationDate: new Date().toISOString(),
                        },
                    },
                });
                this.logger.log(`✅ Cliente migrado para plano FREE: ${billingSubscription.workspaceId}`);
            }
            else {
                this.logger.warn(`⚠️ Assinatura ${subscription.id} não encontrada no banco`);
            }
        });
    }
    mapStripeSubscriptionStatus(stripeStatus) {
        const statusMap = {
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
    handleSubscriptionCancellationScheduled(subscription) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📅 Cancelamento agendado para final do período');
            this.logger.log(`🔍 Subscription ID: ${subscription.id}`);
            this.logger.log(`🔍 Data de cancelamento: ${new Date(subscription.current_period_end * 1000).toISOString()}`);
            this.logger.log(`🔍 cancel_at_period_end: ${subscription.cancel_at_period_end}`);
            const billingSubscription = yield this.prisma.billingSubscription.findUnique({
                where: { stripeSubscriptionId: subscription.id },
                include: { workspace: true },
            });
            if (billingSubscription) {
                yield this.prisma.billingSubscription.update({
                    where: { id: billingSubscription.id },
                    data: {
                        cancelAtPeriodEnd: true,
                        canceledAt: new Date(),
                        metadata: Object.assign(Object.assign({}, billingSubscription.metadata), { webhookCancellation: true, webhookDate: new Date().toISOString(), webhookReason: 'Cancelamento via portal do cliente' }),
                    },
                });
                this.logger.log(`✅ Assinatura atualizada no banco: cancelAtPeriodEnd = true`);
                const cancellationDate = new Date(subscription.current_period_end * 1000);
                const availableBalance = yield this.calculateAvailableBalance(subscription.customer);
                yield this.prisma.billingAlert.create({
                    data: {
                        workspaceId: billingSubscription.workspaceId,
                        type: 'SUBSCRIPTION_CANCELLATION_SCHEDULED',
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
                this.logger.log(`📅 Cancelamento agendado para ${cancellationDate.toISOString()}`);
                this.logger.log(`💰 Saldo disponível: ${availableBalance}`);
            }
            else {
                this.logger.warn(`⚠️ Assinatura ${subscription.id} não encontrada no banco para cancelamento agendado`);
            }
        });
    }
    handleSubscriptionDowngradeEffective(subscription) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📅 Downgrade agendado efetivado no final do período');
            this.logger.log(`🔍 Subscription ID: ${subscription.id}`);
            const billingSubscription = yield this.prisma.billingSubscription.findUnique({
                where: { stripeSubscriptionId: subscription.id },
                include: {
                    workspace: true,
                    price: {
                        include: { product: true },
                    },
                },
            });
            if (billingSubscription) {
                const subscriptionItem = subscription.items.data[0];
                const newStripePriceId = subscriptionItem.price.id;
                const newPrice = yield this.prisma.price.findFirst({
                    where: { stripePriceId: newStripePriceId },
                    include: { product: true },
                });
                if (newPrice) {
                    yield this.prisma.billingSubscription.update({
                        where: { id: billingSubscription.id },
                        data: {
                            priceId: newPrice.id,
                            status: this.mapStripeSubscriptionStatus(subscription.status),
                            currentPeriodStart: new Date(subscription.current_period_start * 1000),
                            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
                            cancelAtPeriodEnd: false,
                            metadata: Object.assign(Object.assign({}, billingSubscription.metadata), { downgradeEffectiveAt: new Date().toISOString(), previousPriceId: billingSubscription.priceId, newPriceId: newPrice.id, previousPlanName: billingSubscription.price.product.name, newPlanName: newPrice.product.name }),
                        },
                    });
                    yield this.prisma.serviceStatus.update({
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
                    yield this.prisma.billingAlert.create({
                        data: {
                            workspaceId: billingSubscription.workspaceId,
                            type: 'SUBSCRIPTION_DOWNGRADE_EFFECTIVE',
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
                    this.logger.log(`✅ Downgrade efetivado para ${newPrice.product.name} - workspace: ${billingSubscription.workspaceId}`);
                }
                else {
                    this.logger.warn(`⚠️ Novo preço ${newStripePriceId} não encontrado no banco`);
                }
            }
            else {
                this.logger.warn(`⚠️ Assinatura ${subscription.id} não encontrada no banco para downgrade efetivado`);
            }
        });
    }
    calculateAvailableBalance(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!this.stripe) {
                    this.logger.warn('⚠️ Stripe não configurado - não é possível calcular saldo');
                    return 0;
                }
                const customer = yield this.stripe.customers.retrieve(customerId);
                const balance = customer.balance || 0;
                this.logger.log(`💰 Saldo calculado para customer ${customerId}: ${balance}`);
                return balance;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao calcular saldo: ${error.message}`);
                return 0;
            }
        });
    }
    handleInvoicePaid(invoice) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📄 Invoice pago: ${invoice.id}`);
            yield this.handleInvoicePaymentSucceeded(invoice);
        });
    }
    handleInvoicePaymentPaid(paymentData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`💳 Invoice payment paid: ${paymentData.id}`);
            try {
                if (paymentData.invoice) {
                    const invoiceId = typeof paymentData.invoice === 'string'
                        ? paymentData.invoice
                        : paymentData.invoice.id;
                    if (this.stripe && invoiceId) {
                        const invoice = yield this.stripe.invoices.retrieve(invoiceId);
                        yield this.handleInvoicePaymentSucceeded(invoice);
                    }
                }
                else {
                    this.logger.warn(`⚠️ Evento invoice_payment.paid sem invoice associada`);
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar invoice_payment.paid: ${error.message}`);
            }
        });
    }
    handleChargeSucceeded(charge) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`⚡ Charge bem-sucedido: ${charge.id}`);
            try {
                if (charge.invoice) {
                    const invoiceId = typeof charge.invoice === 'string'
                        ? charge.invoice
                        : charge.invoice.id;
                    if (this.stripe && invoiceId) {
                        const invoice = yield this.stripe.invoices.retrieve(invoiceId);
                        yield this.handleInvoicePaymentSucceeded(invoice);
                    }
                }
                this.logger.log(`✅ Charge processado: ${charge.id} - Valor: ${charge.amount / 100} ${charge.currency.toUpperCase()}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar charge.succeeded: ${error.message}`);
            }
        });
    }
    handlePaymentIntentSucceeded(paymentIntent) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🎯 Payment Intent bem-sucedido: ${paymentIntent.id}`);
            try {
                if (paymentIntent.invoice) {
                    const invoiceId = typeof paymentIntent.invoice === 'string'
                        ? paymentIntent.invoice
                        : paymentIntent.invoice.id;
                    if (this.stripe && invoiceId) {
                        const invoice = yield this.stripe.invoices.retrieve(invoiceId);
                        yield this.handleInvoicePaymentSucceeded(invoice);
                    }
                }
                this.logger.log(`✅ Payment Intent processado: ${paymentIntent.id}`);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar payment_intent.succeeded: ${error.message}`);
            }
        });
    }
    handlePaymentIntentCreated(paymentIntent) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📝 Payment Intent criado: ${paymentIntent.id}`);
            this.logger.log(`ℹ️ Payment Intent criado para valor: ${paymentIntent.amount / 100} ${paymentIntent.currency.toUpperCase()}`);
        });
    }
    handleInvoiceItemCreated(invoiceItem) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📋 Invoice item criado: ${invoiceItem.id}`);
            this.logger.log(`ℹ️ Item adicionado à invoice: ${invoiceItem.amount / 100} ${invoiceItem.currency.toUpperCase()}`);
        });
    }
    getPlans(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📋 Obtendo planos...');
            try {
                if (workspaceId) {
                    this.logger.log(`📋 Buscando plano da assinatura do workspace: ${workspaceId}`);
                    const subscription = yield this.prisma.billingSubscription.findUnique({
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
                    const currentProduct = subscription.price.product;
                    return [currentProduct];
                }
                this.logger.log('📋 Listando todos os planos disponíveis...');
                const products = yield this.prisma.product.findMany({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao listar planos: ${error.message}`);
                throw error;
            }
        });
    }
    getWorkspaceBillingData(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j;
            this.logger.log(`💳 Obtendo dados completos de billing do workspace: ${workspaceId}`);
            try {
                const subscription = yield this.prisma.billingSubscription.findUnique({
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
                this.logger.log(`🔍 Assinatura encontrada:`, subscription
                    ? {
                        id: subscription.id,
                        priceId: subscription.priceId,
                        productName: (_b = (_a = subscription.price) === null || _a === void 0 ? void 0 : _a.product) === null || _b === void 0 ? void 0 : _b.name,
                        status: subscription.status,
                        stripeSubscriptionId: subscription.stripeSubscriptionId,
                    }
                    : 'Nenhuma assinatura encontrada');
                const alerts = yield this.prisma.billingAlert.findMany({
                    where: {
                        workspaceId,
                        isResolved: false,
                    },
                    orderBy: { createdAt: 'desc' },
                });
                const workspace = yield this.prisma.workspace.findUnique({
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
                const agentsWithSquads = yield this.prisma.agent.findMany({
                    where: {
                        workspaceId,
                        squadId: { not: null },
                    },
                    select: { squadId: true },
                });
                const credentials = yield this.prisma.credential.findMany({
                    where: { workspaceId },
                    select: { app: true },
                });
                const squadAgentCounts = {};
                agentsWithSquads.forEach((agent) => {
                    if (agent.squadId) {
                        squadAgentCounts[agent.squadId] =
                            (squadAgentCounts[agent.squadId] || 0) + 1;
                    }
                });
                const maxAgentsPerSquad = Object.keys(squadAgentCounts).length > 0
                    ? Math.max(...Object.values(squadAgentCounts))
                    : 0;
                const whatsappWebCount = credentials.filter((i) => { var _a; return ((_a = i.app) === null || _a === void 0 ? void 0 : _a.slug) === 'WHATSAPP_WEB'; }).length;
                const whatsappAPICount = credentials.filter((i) => { var _a; return ((_a = i.app) === null || _a === void 0 ? void 0 : _a.slug) === 'whatsapp-api'; }).length;
                const webchatCount = credentials.filter((i) => { var _a; return ((_a = i.app) === null || _a === void 0 ? void 0 : _a.slug) === 'webchat'; }).length;
                const currentMonth = new Date();
                currentMonth.setDate(1);
                currentMonth.setHours(0, 0, 0, 0);
                const monthlyConversationsCount = yield this.prisma.contact.count({
                    where: {
                        workspaceId,
                        updatedAt: {
                            gte: currentMonth,
                        },
                    },
                });
                const flowStepsCount = yield this.prisma.node.count({
                    where: {
                        flowId: {
                            in: yield this.prisma.flow
                                .findMany({
                                where: { workspaceId },
                                select: { id: true },
                            })
                                .then((flows) => flows.map((f) => f.id)),
                        },
                    },
                });
                const modelsWithOwnKeysCount = yield this.prisma.model.count({
                    where: {
                        agents: {
                            some: {
                                workspaceId,
                            },
                        },
                        provider: {
                            settings: {
                                path: ['apiKey'],
                                not: client_1.Prisma.JsonNull,
                            },
                        },
                    },
                });
                const workspaceCounts = workspace === null || workspace === void 0 ? void 0 : workspace._count;
                const storageUsed = (Math.round(((workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.contacts) || 0) * 0.1 +
                    ((workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.agents) || 0) * 0.5) *
                    100) /
                    100;
                const productLimits = ((_d = (_c = subscription === null || subscription === void 0 ? void 0 : subscription.price) === null || _c === void 0 ? void 0 : _c.product) === null || _d === void 0 ? void 0 : _d.limits) || {};
                const getLimit = (key, defaultValue = 0) => {
                    if (productLimits[key] !== undefined) {
                        return productLimits[key];
                    }
                    return defaultValue;
                };
                const usage = {
                    agents: {
                        current: (workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.agents) || 0,
                        limit: getLimit('agents', 0),
                    },
                    squads: {
                        current: (workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.squads) || 0,
                        limit: getLimit('squads', 0),
                    },
                    agentsPerSquad: {
                        current: maxAgentsPerSquad,
                        limit: getLimit('agentsPerSquad', 0),
                    },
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
                        current: (workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.credentials) || 0,
                        limit: getLimit('credentials', 0),
                    },
                    flows: {
                        current: (workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.flows) || 0,
                        limit: getLimit('flows', 0),
                    },
                    flowSteps: {
                        current: flowStepsCount,
                        limit: getLimit('flowSteps', 0),
                    },
                    projects: {
                        current: (workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.projects) || 0,
                        limit: getLimit('projects', 0),
                    },
                    contacts: {
                        current: (workspaceCounts === null || workspaceCounts === void 0 ? void 0 : workspaceCounts.contacts) || 0,
                        limit: getLimit('contacts', 0),
                    },
                    monthlyCredits: {
                        current: 0,
                        limit: getLimit('monthlyCredits', 0),
                    },
                    conversations: {
                        current: monthlyConversationsCount,
                        limit: getLimit('monthlyConversations', 0),
                    },
                    storage: {
                        current: storageUsed,
                        limit: getLimit('storage', 1),
                    },
                    modelsWithOwnKeys: {
                        current: modelsWithOwnKeysCount,
                        limit: getLimit('modelsWithOwnKeys', 0),
                    },
                    modelsWithCredits: {
                        current: 0,
                        limit: getLimit('modelsWithCredits', 0),
                    },
                    creditPackages: {
                        current: 0,
                        limit: getLimit('creditPackages', 0),
                    },
                };
                const scheduledDowngrades = yield this.getScheduledDowngrades(workspaceId);
                let paymentMethods = [];
                let defaultPaymentMethod = null;
                if (subscription === null || subscription === void 0 ? void 0 : subscription.stripeCustomerId) {
                    try {
                        const customer = yield this.prisma.stripeCustomer.findUnique({
                            where: { stripeCustomerId: subscription.stripeCustomerId },
                        });
                        if (customer) {
                            paymentMethods = yield this.prisma.stripePaymentMethod.findMany({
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
                            defaultPaymentMethod = yield this.prisma.stripePaymentMethod.findFirst({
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
                    }
                    catch (error) {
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
                                price: subscription.price.unitAmount / 100,
                                interval: subscription.price.recurring
                                    ? this.normalizeInterval(subscription.price.recurring.interval ||
                                        'monthly')
                                    : 'one_time',
                            },
                            currentPeriodStart: (_e = subscription.currentPeriodStart) === null || _e === void 0 ? void 0 : _e.toISOString(),
                            currentPeriodEnd: (_f = subscription.currentPeriodEnd) === null || _f === void 0 ? void 0 : _f.toISOString(),
                            cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
                            trialStart: (_g = subscription.trialStart) === null || _g === void 0 ? void 0 : _g.toISOString(),
                            trialEnd: (_h = subscription.trialEnd) === null || _h === void 0 ? void 0 : _h.toISOString(),
                            metadata: subscription.metadata,
                            stripeCustomerId: subscription.stripeCustomerId,
                            stripeSubscriptionId: subscription.stripeSubscriptionId,
                        }
                        : null,
                    scheduledDowngrades,
                    invoices: ((_j = subscription === null || subscription === void 0 ? void 0 : subscription.invoices) === null || _j === void 0 ? void 0 : _j.map((invoice) => {
                        var _a, _b;
                        return ({
                            id: invoice.stripeInvoiceId || invoice.id,
                            amount: invoice.amountDue / 100,
                            status: (invoice.status || 'DRAFT').toLowerCase(),
                            dueDate: (_a = invoice.dueDate) === null || _a === void 0 ? void 0 : _a.toISOString(),
                            paidAt: (_b = invoice.paidAt) === null || _b === void 0 ? void 0 : _b.toISOString(),
                            hostedInvoiceUrl: invoice.hostedInvoiceUrl,
                        });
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter dados de billing: ${error.message}`);
                throw error;
            }
        });
    }
    getScheduledDowngrades(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📅 Obtendo downgrades agendados: ${workspaceId}`);
            try {
                const subscription = yield this.prisma.billingSubscription.findUnique({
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
                const metadata = subscription.metadata;
                if ((metadata === null || metadata === void 0 ? void 0 : metadata.downgradeScheduled) &&
                    (metadata === null || metadata === void 0 ? void 0 : metadata.changeType) === 'DOWNGRADE') {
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter downgrades agendados: ${error.message}`);
                throw error;
            }
        });
    }
    getServiceStatus(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📊 Obtendo status do serviço: ${workspaceId}`);
            try {
                const serviceStatus = yield this.prisma.serviceStatus.findUnique({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter status do serviço: ${error.message}`);
                throw error;
            }
        });
    }
    getBillingAlerts(workspaceId, isResolved) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔔 Obtendo alertas de billing: ${workspaceId}`);
            try {
                const where = { workspaceId };
                if (isResolved !== undefined)
                    where.isResolved = isResolved;
                const alerts = yield this.prisma.billingAlert.findMany({
                    where,
                    orderBy: { createdAt: 'desc' },
                });
                return alerts;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter alertas: ${error.message}`);
                throw error;
            }
        });
    }
    resolveAlert(alertId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`✅ Marcando alerta como resolvido: ${alertId}`);
            try {
                const alert = yield this.prisma.billingAlert.update({
                    where: { id: alertId },
                    data: {
                        isResolved: true,
                    },
                });
                return alert;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao resolver alerta: ${error.message}`);
                throw error;
            }
        });
    }
    getInvoices(subscriptionId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📋 Obtendo invoices da assinatura: ${subscriptionId}`);
            try {
                const invoices = yield this.prisma.billingInvoice.findMany({
                    where: { subscriptionId },
                    orderBy: { createdAt: 'desc' },
                });
                return invoices;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter invoices: ${error.message}`);
                throw error;
            }
        });
    }
    scheduleDowngrade(workspaceId, newPriceId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log('📅 Agendando downgrade de forma controlada...');
            try {
                const currentSubscription = yield this.prisma.billingSubscription.findUnique({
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
                const newPrice = yield this.prisma.price.findUnique({
                    where: { id: newPriceId },
                    include: { product: true },
                });
                if (!newPrice) {
                    throw new Error('Novo preço não encontrado');
                }
                const currentPrice = currentSubscription.price.unitAmount || 0;
                const newPriceAmount = newPrice.unitAmount || 0;
                if (newPriceAmount >= currentPrice) {
                    throw new Error('Operação não é um downgrade');
                }
                const currentPeriodEnd = currentSubscription.currentPeriodEnd || new Date();
                if (!this.stripe) {
                    throw new Error('Stripe não configurado');
                }
                yield this.stripe.subscriptions.update(currentSubscription.stripeSubscriptionId, {
                    items: [
                        {
                            id: ((_a = (yield this.stripe.subscriptionItems.list({
                                subscription: currentSubscription.stripeSubscriptionId,
                            })).data[0]) === null || _a === void 0 ? void 0 : _a.id) || '',
                            price: newPrice.stripePriceId,
                        },
                    ],
                    proration_behavior: 'none',
                    billing_cycle_anchor: Math.floor(currentPeriodEnd.getTime() / 1000),
                    proration_date: Math.floor(currentPeriodEnd.getTime() / 1000),
                });
                yield this.prisma.billingSubscription.update({
                    where: { id: currentSubscription.id },
                    data: {
                        metadata: Object.assign(Object.assign({}, currentSubscription.metadata), { downgradeScheduled: true, changeType: 'DOWNGRADE', scheduledAt: new Date().toISOString(), effectiveDate: currentPeriodEnd.toISOString(), previousPriceId: currentSubscription.priceId, newPriceId: newPrice.id, previousPlanName: currentSubscription.price.product.name, newPlanName: newPrice.product.name, immediateEffect: false }),
                    },
                });
                yield this.prisma.billingAlert.create({
                    data: {
                        workspaceId,
                        type: 'SUBSCRIPTION_DOWNGRADE_SCHEDULED',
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
                this.logger.log(`✅ Downgrade agendado para ${currentPeriodEnd.toISOString()}`);
                return {
                    success: true,
                    scheduledDate: currentPeriodEnd,
                    currentPlan: currentSubscription.price.product.name,
                    newPlan: newPrice.product.name,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao agendar downgrade: ${error.message}`);
                throw error;
            }
        });
    }
    cancelSubscription(subscriptionId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🗑️ Cancelando assinatura: ${subscriptionId}`);
            try {
                const subscription = yield this.prisma.billingSubscription.findUnique({
                    where: { id: subscriptionId },
                });
                if (!subscription) {
                    throw new Error('Assinatura não encontrada');
                }
                if (subscription.stripeSubscriptionId && this.stripe) {
                    yield this.stripe.subscriptions.update(subscription.stripeSubscriptionId, {
                        cancel_at_period_end: true,
                    });
                }
                yield this.prisma.billingSubscription.update({
                    where: { id: subscriptionId },
                    data: {
                        cancelAtPeriodEnd: true,
                        canceledAt: new Date(),
                    },
                });
                return subscription;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao cancelar assinatura: ${error.message}`);
                throw error;
            }
        });
    }
    processStripeWebhook(rawBody, signature, webhookSecret) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📊 Processando webhook do Stripe...');
            this.logger.log(`🔍 Signature recebida: ${signature ? 'Presente' : 'Ausente'}`);
            try {
                if (!this.stripe) {
                    throw new Error('Stripe não configurado');
                }
                this.logger.log('🔍 Validando assinatura do webhook...');
                if (!rawBody) {
                    throw new Error('Raw body não encontrado no request');
                }
                const bodyString = typeof rawBody === 'string' ? rawBody : rawBody.toString();
                this.logger.log(`🔍 Raw body length: ${bodyString.length} chars`);
                const stripeEvent = this.stripe.webhooks.constructEvent(bodyString, signature, webhookSecret);
                this.logger.log(`✅ Webhook validado. Tipo: ${stripeEvent.type}`);
                yield this.handleStripeWebhook(stripeEvent);
                this.logger.log('✅ Webhook processado com sucesso');
                return true;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar webhook: ${error.message}`);
                this.logger.error(`❌ Stack trace: ${error.stack}`);
                throw error;
            }
        });
    }
    getCustomerPortalProductsConfig() {
        return __awaiter(this, void 0, void 0, function* () {
            const products = yield this.prisma.product.findMany({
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
                product: product.stripeProductId,
                prices: product.prices
                    .filter((price) => price.stripePriceId)
                    .map((price) => price.stripePriceId),
            }))
                .filter((config) => config.prices.length > 0);
            this.logger.log(`📦 Configurando Customer Portal com ${productsConfig.length} produtos`);
            return productsConfig;
        });
    }
    interceptSubscriptionChange(workspaceId, newPriceId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🚫 Interceptando mudança de plano via Customer Portal...');
            try {
                const currentSubscription = yield this.prisma.billingSubscription.findUnique({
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
                const newPrice = yield this.prisma.price.findUnique({
                    where: { id: newPriceId },
                    include: { product: true },
                });
                if (!newPrice) {
                    throw new Error('Novo preço não encontrado');
                }
                const currentPrice = currentSubscription.price.unitAmount || 0;
                const newPriceAmount = newPrice.unitAmount || 0;
                const isUpgrade = newPriceAmount > currentPrice;
                const isDowngrade = newPriceAmount < currentPrice;
                this.logger.log(`💰 Análise: ${currentPrice} → ${newPriceAmount} (${isUpgrade ? 'UPGRADE' : isDowngrade ? 'DOWNGRADE' : 'MESMO_PRECO'})`);
                this.logger.log('✅ Mudança permitida via Customer Portal - Stripe controlará prorata');
                return {
                    allowed: true,
                    changeType: isUpgrade
                        ? 'UPGRADE'
                        : isDowngrade
                            ? 'DOWNGRADE'
                            : 'SAME_PRICE',
                    willHaveProrata: isUpgrade,
                    noProrata: isDowngrade,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao interceptar mudança: ${error.message}`);
                throw error;
            }
        });
    }
    createCustomerPortalSession(workspaceId, returnUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            this.logger.log('🏠 Criando sessão do Customer Portal...');
            if (!this.stripe) {
                throw new Error('Stripe não configurado');
            }
            try {
                const subscription = yield this.prisma.billingSubscription.findUnique({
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
                let stripeCustomerId = subscription.stripeCustomerId;
                if (!stripeCustomerId) {
                    throw new Error('Customer ID do Stripe não encontrado');
                }
                try {
                    yield this.stripe.customers.retrieve(stripeCustomerId);
                }
                catch (customerError) {
                    if ((_a = customerError.message) === null || _a === void 0 ? void 0 : _a.includes('No such customer')) {
                        this.logger.warn(`⚠️ Customer ${stripeCustomerId} não existe no Stripe, criando novo customer...`);
                        const newCustomer = yield this.stripe.customers.create({
                            email: ((_b = subscription.workspace.createdBy) === null || _b === void 0 ? void 0 : _b.email) ||
                                'workspace@supersquad.com',
                            name: subscription.workspace.name,
                            metadata: {
                                workspaceId: subscription.workspaceId,
                                workspaceSlug: subscription.workspace.slug,
                                recreatedAt: new Date().toISOString(),
                            },
                        });
                        yield this.prisma.billingSubscription.update({
                            where: { workspaceId },
                            data: {
                                stripeCustomerId: newCustomer.id,
                                metadata: Object.assign(Object.assign({}, subscription.metadata), { customerRecreatedAt: new Date().toISOString(), oldCustomerId: stripeCustomerId, newCustomerId: newCustomer.id }),
                            },
                        });
                        stripeCustomerId = newCustomer.id;
                        this.logger.log(`✅ Novo customer criado: ${newCustomer.id}`);
                    }
                    else {
                        throw customerError;
                    }
                }
                try {
                    const session = yield this.stripe.billingPortal.sessions.create({
                        customer: stripeCustomerId,
                        return_url: returnUrl,
                    });
                    this.logger.log(`✅ Sessão do Customer Portal criada: ${session.id}`);
                    return {
                        id: session.id,
                        url: session.url,
                    };
                }
                catch (portalError) {
                    if ((_c = portalError.message) === null || _c === void 0 ? void 0 : _c.includes('configuration')) {
                        this.logger.warn('⚠️ Configuração do Customer Portal não encontrada, criando configuração padrão...');
                        const productsConfig = yield this.getCustomerPortalProductsConfig();
                        const configuration = yield this.stripe.billingPortal.configurations.create({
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
                                    enabled: true,
                                    default_allowed_updates: ['price'],
                                    products: productsConfig,
                                },
                            },
                        });
                        this.logger.log(`✅ Configuração padrão criada: ${configuration.id}`);
                        const session = yield this.stripe.billingPortal.sessions.create({
                            customer: stripeCustomerId,
                            return_url: returnUrl,
                            configuration: configuration.id,
                        });
                        this.logger.log(`✅ Sessão do Customer Portal criada com configuração padrão: ${session.id}`);
                        return {
                            id: session.id,
                            url: session.url,
                        };
                    }
                    throw portalError;
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar sessão do Customer Portal: ${error.message}`);
                throw error;
            }
        });
    }
    processWebhookInDevelopmentMode(rawBody) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.warn('🧪 Modo desenvolvimento: tentando processar sem validação de assinatura');
            try {
                if (!rawBody) {
                    throw new Error('Raw body não encontrado para modo desenvolvimento');
                }
                const bodyString = typeof rawBody === 'string' ? rawBody : rawBody.toString();
                const eventData = JSON.parse(bodyString);
                this.logger.log(`🧪 Processando evento mock: ${eventData.type}`);
                yield this.handleStripeWebhook(eventData);
                return true;
            }
            catch (devError) {
                this.logger.error(`❌ Erro mesmo em modo desenvolvimento: ${devError.message}`);
                throw devError;
            }
        });
    }
    createPaymentMethod(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('💳 Criando método de pagamento...');
            try {
                const customer = yield this.prisma.stripeCustomer.findUnique({
                    where: { stripeCustomerId: data.stripeCustomerId },
                });
                if (!customer) {
                    throw new Error('Customer não encontrado');
                }
                if (data.isDefault) {
                    yield this.prisma.stripePaymentMethod.updateMany({
                        where: {
                            customerId: customer.id,
                            isDefault: true
                        },
                        data: { isDefault: false },
                    });
                }
                const paymentMethod = yield this.prisma.stripePaymentMethod.create({
                    data: {
                        stripePaymentMethodId: `pm_mock_${Date.now()}`,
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar método de pagamento: ${error.message}`);
                throw error;
            }
        });
    }
    getCustomerPaymentMethods(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📋 Listando métodos de pagamento do customer: ${customerId}`);
            try {
                const paymentMethods = yield this.prisma.stripePaymentMethod.findMany({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao listar métodos de pagamento: ${error.message}`);
                throw error;
            }
        });
    }
    updatePaymentMethod(paymentMethodId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 Atualizando método de pagamento: ${paymentMethodId}`);
            try {
                if (data.isDefault) {
                    const currentMethod = yield this.prisma.stripePaymentMethod.findUnique({
                        where: { id: paymentMethodId },
                        include: { customer: true },
                    });
                    if (currentMethod) {
                        yield this.prisma.stripePaymentMethod.updateMany({
                            where: {
                                customerId: currentMethod.customerId,
                                isDefault: true,
                                id: { not: paymentMethodId },
                            },
                            data: { isDefault: false },
                        });
                    }
                }
                const paymentMethod = yield this.prisma.stripePaymentMethod.update({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar método de pagamento: ${error.message}`);
                throw error;
            }
        });
    }
    deletePaymentMethod(paymentMethodId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🗑️ Removendo método de pagamento: ${paymentMethodId}`);
            try {
                const paymentMethod = yield this.prisma.stripePaymentMethod.delete({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao remover método de pagamento: ${error.message}`);
                throw error;
            }
        });
    }
    setDefaultPaymentMethod(paymentMethodId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🎯 Definindo método de pagamento padrão: ${paymentMethodId}`);
            try {
                const paymentMethod = yield this.prisma.stripePaymentMethod.findUnique({
                    where: { id: paymentMethodId },
                    include: { customer: true },
                });
                if (!paymentMethod) {
                    throw new Error('Método de pagamento não encontrado');
                }
                yield this.prisma.stripePaymentMethod.updateMany({
                    where: {
                        customerId: paymentMethod.customerId,
                        isDefault: true,
                    },
                    data: { isDefault: false },
                });
                const updatedPaymentMethod = yield this.prisma.stripePaymentMethod.update({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao definir método padrão: ${error.message}`);
                throw error;
            }
        });
    }
    getDefaultPaymentMethod(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📊 Obtendo método de pagamento padrão do customer: ${customerId}`);
            try {
                const paymentMethod = yield this.prisma.stripePaymentMethod.findFirst({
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
                }
                else {
                    this.logger.log(`ℹ️ Nenhum método padrão encontrado para o customer`);
                }
                return paymentMethod;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter método padrão: ${error.message}`);
                throw error;
            }
        });
    }
    createOrUpdateStripeCustomer(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            this.logger.log(`🆕 Criando/atualizando StripeCustomer: ${data.stripeCustomerId}`);
            try {
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: data.workspaceId },
                    include: { createdBy: true },
                });
                if (!workspace) {
                    throw new Error(`Workspace não encontrado: ${data.workspaceId}`);
                }
                const existingCustomer = yield this.prisma.stripeCustomer.findUnique({
                    where: { stripeCustomerId: data.stripeCustomerId },
                });
                if (existingCustomer) {
                    this.logger.log(`✅ StripeCustomer já existe: ${data.stripeCustomerId}`);
                    return existingCustomer;
                }
                let customerData = {};
                try {
                    if (!data.stripeCustomerId.startsWith('cus_test_')) {
                        const stripeCustomer = yield this.stripe.customers.retrieve(data.stripeCustomerId);
                        if (stripeCustomer.deleted) {
                            throw new Error('Customer foi deletado no Stripe');
                        }
                        customerData = {
                            email: stripeCustomer.email || data.email || ((_a = workspace.createdBy) === null || _a === void 0 ? void 0 : _a.email) || 'workspace@supersquad.com',
                            name: stripeCustomer.name || data.name || ((_b = workspace.createdBy) === null || _b === void 0 ? void 0 : _b.name) || workspace.name,
                            phone: stripeCustomer.phone || data.phone || null,
                            address: stripeCustomer.address ? JSON.parse(JSON.stringify(stripeCustomer.address)) : (data.address || {}),
                            metadata: Object.assign(Object.assign(Object.assign({}, (stripeCustomer.metadata ? JSON.parse(JSON.stringify(stripeCustomer.metadata)) : {})), (data.metadata || {})), { workspaceId: data.workspaceId, createdFromWebhook: true }),
                        };
                    }
                    else {
                        customerData = {
                            email: data.email || ((_c = workspace.createdBy) === null || _c === void 0 ? void 0 : _c.email) || 'workspace@supersquad.com',
                            name: data.name || ((_d = workspace.createdBy) === null || _d === void 0 ? void 0 : _d.name) || workspace.name,
                            phone: data.phone || null,
                            address: data.address || {},
                            metadata: Object.assign(Object.assign({}, (data.metadata || {})), { test: true, workspaceId: data.workspaceId, createdFromWebhook: true }),
                        };
                    }
                    const customer = yield this.prisma.stripeCustomer.create({
                        data: {
                            stripeCustomerId: data.stripeCustomerId,
                            userId: ((_e = workspace.createdBy) === null || _e === void 0 ? void 0 : _e.id) || workspace.id,
                            email: customerData.email,
                            name: customerData.name,
                            phone: customerData.phone,
                            address: customerData.address,
                            metadata: customerData.metadata,
                        },
                    });
                    this.logger.log(`✅ StripeCustomer criado: ${data.stripeCustomerId}`);
                    return customer;
                }
                catch (stripeError) {
                    this.logger.error(`❌ Erro ao buscar customer no Stripe: ${stripeError.message}`);
                    const customer = yield this.prisma.stripeCustomer.create({
                        data: {
                            stripeCustomerId: data.stripeCustomerId,
                            userId: ((_f = workspace.createdBy) === null || _f === void 0 ? void 0 : _f.id) || workspace.id,
                            email: data.email || ((_g = workspace.createdBy) === null || _g === void 0 ? void 0 : _g.email) || 'workspace@supersquad.com',
                            name: data.name || ((_h = workspace.createdBy) === null || _h === void 0 ? void 0 : _h.name) || workspace.name,
                            phone: data.phone || null,
                            address: data.address || {},
                            metadata: Object.assign(Object.assign({}, (data.metadata || {})), { workspaceId: data.workspaceId, createdFromWebhook: true, error: stripeError.message }),
                        },
                    });
                    this.logger.log(`✅ StripeCustomer criado com dados básicos: ${data.stripeCustomerId}`);
                    return customer;
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar/atualizar StripeCustomer: ${error.message}`);
                throw error;
            }
        });
    }
    syncPaymentMethodsFromStripe(customerId, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            this.logger.log(`🔄 Sincronizando métodos de pagamento do Stripe para customer: ${customerId}`);
            try {
                const customer = yield this.prisma.stripeCustomer.findUnique({
                    where: { stripeCustomerId: customerId },
                });
                if (!customer) {
                    throw new Error('Customer não encontrado no banco de dados');
                }
                this.logger.log(`🔍 Buscando métodos de pagamento do Stripe para customer: ${customerId}`);
                const stripePaymentMethods = yield this.stripeService.getStripePaymentMethodsFromAPI(customerId);
                this.logger.log(`📊 Métodos encontrados no Stripe: ${(stripePaymentMethods === null || stripePaymentMethods === void 0 ? void 0 : stripePaymentMethods.length) || 0}`);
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
                const syncedMethods = [];
                for (const stripeMethod of stripePaymentMethods) {
                    try {
                        const existingMethod = yield this.prisma.stripePaymentMethod.findFirst({
                            where: {
                                stripePaymentMethodId: stripeMethod.id,
                                customerId: customer.id,
                            },
                        });
                        if (existingMethod) {
                            const updatedMethod = yield this.prisma.stripePaymentMethod.update({
                                where: { id: existingMethod.id },
                                data: {
                                    type: stripeMethod.type,
                                    cardBrand: (_a = stripeMethod.card) === null || _a === void 0 ? void 0 : _a.brand,
                                    cardLast4: (_b = stripeMethod.card) === null || _b === void 0 ? void 0 : _b.last4,
                                    cardExpMonth: (_c = stripeMethod.card) === null || _c === void 0 ? void 0 : _c.exp_month,
                                    cardExpYear: (_d = stripeMethod.card) === null || _d === void 0 ? void 0 : _d.exp_year,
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
                        }
                        else {
                            const newMethod = yield this.prisma.stripePaymentMethod.create({
                                data: {
                                    stripePaymentMethodId: stripeMethod.id,
                                    customerId: customer.id,
                                    type: stripeMethod.type,
                                    cardBrand: (_e = stripeMethod.card) === null || _e === void 0 ? void 0 : _e.brand,
                                    cardLast4: (_f = stripeMethod.card) === null || _f === void 0 ? void 0 : _f.last4,
                                    cardExpMonth: (_g = stripeMethod.card) === null || _g === void 0 ? void 0 : _g.exp_month,
                                    cardExpYear: (_h = stripeMethod.card) === null || _h === void 0 ? void 0 : _h.exp_year,
                                    isDefault: false,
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
                    }
                    catch (methodError) {
                        this.logger.error(`❌ Erro ao processar método ${stripeMethod.id}: ${methodError.message}`);
                    }
                }
                const defaultPaymentMethod = yield this.stripeService.getDefaultPaymentMethodFromStripe(customerId);
                if (defaultPaymentMethod) {
                    yield this.prisma.stripePaymentMethod.updateMany({
                        where: {
                            customerId: customer.id,
                            isDefault: true
                        },
                        data: { isDefault: false },
                    });
                    const defaultMethod = yield this.prisma.stripePaymentMethod.findFirst({
                        where: {
                            stripePaymentMethodId: defaultPaymentMethod.id,
                            customerId: customer.id,
                        },
                    });
                    if (defaultMethod) {
                        yield this.prisma.stripePaymentMethod.update({
                            where: { id: defaultMethod.id },
                            data: { isDefault: true },
                        });
                        this.logger.log(`✅ Método padrão sincronizado: ${defaultMethod.id}`);
                    }
                }
                else {
                    this.logger.log('ℹ️ Nenhum método padrão encontrado no Stripe, verificando métodos locais...');
                    const allMethods = yield this.prisma.stripePaymentMethod.findMany({
                        where: { customerId: customer.id },
                    });
                    this.logger.log(`📊 Total de métodos encontrados para o customer: ${allMethods.length}`);
                    if (allMethods.length === 1 && !allMethods[0].isDefault) {
                        this.logger.log(`🎯 Definindo único método como padrão: ${allMethods[0].id}`);
                        yield this.prisma.stripePaymentMethod.update({
                            where: { id: allMethods[0].id },
                            data: { isDefault: true },
                        });
                        this.logger.log(`✅ Único método de pagamento definido como padrão: ${allMethods[0].id}`);
                    }
                    else if (allMethods.length > 1) {
                        const hasDefault = allMethods.some(method => method.isDefault);
                        this.logger.log(`📊 Múltiplos métodos encontrados, tem padrão: ${hasDefault}`);
                        if (!hasDefault) {
                            this.logger.log(`🎯 Definindo primeiro método como padrão: ${allMethods[0].id}`);
                            yield this.prisma.stripePaymentMethod.update({
                                where: { id: allMethods[0].id },
                                data: { isDefault: true },
                            });
                            this.logger.log(`✅ Primeiro método de pagamento definido como padrão: ${allMethods[0].id}`);
                        }
                    }
                    else {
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao sincronizar métodos de pagamento: ${error.message}`);
                throw error;
            }
        });
    }
};
exports.BillingService = BillingService;
exports.BillingService = BillingService = BillingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        stripe_service_1.StripeService])
], BillingService);
//# sourceMappingURL=billing.service.js.map