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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const stripe_client_1 = require("./stripe.client");
let StripeService = class StripeService {
    constructor(prisma) {
        this.prisma = prisma;
        this.stripe = null;
        const stripeKey = process.env.STRIPE_SECRET_KEY;
        if (stripeKey) {
            this.stripe = new stripe_client_1.StripeClient().getClient();
        }
        else {
            console.warn('STRIPE_SECRET_KEY not found. Stripe functionality will be limited.');
        }
    }
    getStripeCustomers(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const where = {};
            if (userId) {
                where.user_id = userId;
            }
            const customers = yield this.prisma.stripeCustomer.findMany({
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
        });
    }
    getStripeCustomer(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const customer = yield this.prisma.stripeCustomer.findUnique({
                where: { id },
                include: {
                    subscriptions: true,
                    invoices: true,
                    paymentMethods: true,
                },
            });
            if (!customer) {
                throw new common_1.NotFoundException(`Stripe customer with ID ${id} not found`);
            }
            return { data: customer };
        });
    }
    getStripeCustomerByStripeId(stripeCustomerId) {
        return __awaiter(this, void 0, void 0, function* () {
            const customer = yield this.prisma.stripeCustomer.findUnique({
                where: { stripeCustomerId: stripeCustomerId },
                include: {
                    subscriptions: true,
                    invoices: true,
                    paymentMethods: true,
                },
            });
            if (!customer) {
                throw new common_1.NotFoundException(`Stripe customer with Stripe ID ${stripeCustomerId} not found`);
            }
            return { data: customer };
        });
    }
    createStripeCustomer(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const now = new Date();
            const customer = yield this.prisma.stripeCustomer.create({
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
        });
    }
    updateStripeCustomer(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingCustomer = yield this.prisma.stripeCustomer.findUnique({
                where: { id },
            });
            if (!existingCustomer) {
                throw new common_1.NotFoundException(`Stripe customer with ID ${id} not found`);
            }
            const updateData = {
                updated_at: new Date(),
            };
            if (data.user_id !== undefined)
                updateData.user_id = data.user_id;
            if (data.email !== undefined)
                updateData.email = data.email;
            if (data.name !== undefined)
                updateData.name = data.name;
            if (data.phone !== undefined)
                updateData.phone = data.phone;
            if (data.address !== undefined)
                updateData.address = data.address;
            if (data.metadata !== undefined)
                updateData.metadata = data.metadata;
            const updatedCustomer = yield this.prisma.stripeCustomer.update({
                where: { id },
                data: updateData,
                include: {
                    subscriptions: true,
                    invoices: true,
                    paymentMethods: true,
                },
            });
            return { data: updatedCustomer };
        });
    }
    updateStripeCustomerByStripeId(stripeCustomerId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingCustomer = yield this.prisma.stripeCustomer.findUnique({
                where: { stripeCustomerId: stripeCustomerId },
            });
            if (!existingCustomer) {
                throw new common_1.NotFoundException(`Stripe customer with Stripe ID ${stripeCustomerId} not found`);
            }
            const updateData = {
                updated_at: new Date(),
            };
            if (data.user_id !== undefined)
                updateData.user_id = data.user_id;
            if (data.email !== undefined)
                updateData.email = data.email;
            if (data.name !== undefined)
                updateData.name = data.name;
            if (data.phone !== undefined)
                updateData.phone = data.phone;
            if (data.address !== undefined)
                updateData.address = data.address;
            if (data.metadata !== undefined)
                updateData.metadata = data.metadata;
            const updatedCustomer = yield this.prisma.stripeCustomer.update({
                where: { stripeCustomerId: stripeCustomerId },
                data: updateData,
                include: {
                    subscriptions: true,
                    invoices: true,
                    paymentMethods: true,
                },
            });
            return { data: updatedCustomer };
        });
    }
    deleteStripeCustomer(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingCustomer = yield this.prisma.stripeCustomer.findUnique({
                where: { id },
            });
            if (!existingCustomer) {
                throw new common_1.NotFoundException(`Stripe customer with ID ${id} not found`);
            }
            yield this.prisma.stripeCustomer.delete({
                where: { id },
            });
            return { message: 'Stripe customer deleted successfully' };
        });
    }
    getStripeSubscriptions(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            const where = {};
            if (customerId) {
                where.customer_id = customerId;
            }
            const subscriptions = yield this.prisma.stripeSubscription.findMany({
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
        });
    }
    getStripeSubscription(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const subscription = yield this.prisma.stripeSubscription.findUnique({
                where: { id },
                include: {
                    customer: true,
                    invoices: true,
                },
            });
            if (!subscription) {
                throw new common_1.NotFoundException(`Stripe subscription with ID ${id} not found`);
            }
            return { data: subscription };
        });
    }
    getStripeSubscriptionByStripeId(stripeSubscriptionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const subscription = yield this.prisma.stripeSubscription.findUnique({
                where: { stripeSubscriptionId: stripeSubscriptionId },
                include: {
                    customer: true,
                    invoices: true,
                },
            });
            if (!subscription) {
                throw new common_1.NotFoundException(`Stripe subscription with Stripe ID ${stripeSubscriptionId} not found`);
            }
            return { data: subscription };
        });
    }
    createStripeSubscription(data) {
        return __awaiter(this, void 0, void 0, function* () {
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
                const customer = yield this.prisma.stripeCustomer.findUnique({
                    where: { id: data.customer_id },
                });
                if (!customer) {
                    console.error('❌ Customer não encontrado:', data.customer_id);
                    throw new Error(`Customer with ID ${data.customer_id} not found`);
                }
                console.log('✅ Customer encontrado:', customer.id);
                const now = new Date();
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
                const subscription = yield this.prisma.stripeSubscription.create({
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
            }
            catch (error) {
                console.error('❌ Erro ao criar subscription:', error);
                console.error('❌ Dados recebidos:', data);
                throw error;
            }
        });
    }
    updateStripeSubscription(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingSubscription = yield this.prisma.stripeSubscription.findUnique({
                where: { id },
            });
            if (!existingSubscription) {
                throw new common_1.NotFoundException(`Stripe subscription with ID ${id} not found`);
            }
            const updateData = {
                updated_at: new Date(),
            };
            if (data.status !== undefined)
                updateData.status = data.status;
            if (data.plan_id !== undefined)
                updateData.plan_id = data.plan_id;
            if (data.plan_name !== undefined)
                updateData.plan_name = data.plan_name;
            if (data.price_id !== undefined)
                updateData.price_id = data.price_id;
            if (data.amount !== undefined)
                updateData.amount = data.amount;
            if (data.currency !== undefined)
                updateData.currency = data.currency;
            if (data.interval !== undefined)
                updateData.interval = data.interval;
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
            if (data.trial_end !== undefined)
                updateData.trial_end = data.trial_end;
            if (data.metadata !== undefined)
                updateData.metadata = data.metadata;
            const updatedSubscription = yield this.prisma.stripeSubscription.update({
                where: { id },
                data: updateData,
                include: {
                    customer: true,
                    invoices: true,
                },
            });
            return { data: updatedSubscription };
        });
    }
    deleteStripeSubscription(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingSubscription = yield this.prisma.stripeSubscription.findUnique({
                where: { id },
            });
            if (!existingSubscription) {
                throw new common_1.NotFoundException(`Stripe subscription with ID ${id} not found`);
            }
            yield this.prisma.stripeSubscription.delete({
                where: { id },
            });
            return { message: 'Stripe subscription deleted successfully' };
        });
    }
    getStripeInvoices(customerId, subscriptionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const where = {};
            if (customerId) {
                where.customer_id = customerId;
            }
            if (subscriptionId) {
                where.subscription_id = subscriptionId;
            }
            const invoices = yield this.prisma.stripeInvoice.findMany({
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
        });
    }
    getStripeInvoice(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const invoice = yield this.prisma.stripeInvoice.findUnique({
                where: { id },
                include: {
                    customer: true,
                    subscription: true,
                },
            });
            if (!invoice) {
                throw new common_1.NotFoundException(`Stripe invoice with ID ${id} not found`);
            }
            return { data: invoice };
        });
    }
    getStripeInvoiceByStripeId(stripeInvoiceId) {
        return __awaiter(this, void 0, void 0, function* () {
            const invoice = yield this.prisma.stripeInvoice.findUnique({
                where: { stripeInvoiceId: stripeInvoiceId },
                include: {
                    customer: true,
                    subscription: true,
                },
            });
            if (!invoice) {
                throw new common_1.NotFoundException(`Stripe invoice with Stripe ID ${stripeInvoiceId} not found`);
            }
            return { data: invoice };
        });
    }
    createStripeInvoice(data) {
        return __awaiter(this, void 0, void 0, function* () {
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
                const customer = yield this.prisma.stripeCustomer.findUnique({
                    where: { id: data.customer_id },
                });
                if (!customer) {
                    console.error('❌ Customer não encontrado:', data.customer_id);
                    throw new Error(`Customer with ID ${data.customer_id} not found for invoice`);
                }
                console.log('✅ Customer encontrado:', customer.id);
                if (data.subscription_id) {
                    console.log('🔍 DEBUG - Verificando subscription_id:', data.subscription_id);
                    let subscription = null;
                    let attempts = 0;
                    const maxAttempts = 3;
                    const delay = 1000;
                    while (attempts < maxAttempts && !subscription) {
                        subscription = yield this.prisma.stripeSubscription.findUnique({
                            where: { stripeSubscriptionId: data.subscription_id },
                        });
                        console.log(`🔍 DEBUG - Tentativa ${attempts + 1}/${maxAttempts} - Busca por subscription:`, {
                            stripeSubscriptionId: data.subscription_id,
                            subscriptionFound: !!subscription,
                            subscriptionId: subscription === null || subscription === void 0 ? void 0 : subscription.id,
                            subscriptionStripeId: subscription === null || subscription === void 0 ? void 0 : subscription.stripeSubscription_id,
                        });
                        if (!subscription && attempts < maxAttempts - 1) {
                            console.log(`⏳ Subscription não encontrada, aguardando ${delay}ms antes da próxima tentativa...`);
                            yield new Promise((resolve) => setTimeout(resolve, delay));
                        }
                        attempts++;
                    }
                    if (subscription) {
                        console.log('✅ Subscription encontrada localmente:', subscription.id);
                        data.subscription_id = subscription.id;
                    }
                    else {
                        console.warn('⚠️ Subscription não encontrada após todas as tentativas, definindo como undefined:', data.subscription_id);
                        console.log('🔍 DEBUG - Tentando buscar todas as subscriptions para debug...');
                        const allSubscriptions = yield this.prisma.stripeSubscription.findMany({
                            select: { id: true, stripeSubscriptionId: true, planName: true },
                        });
                        console.log('🔍 DEBUG - Todas as subscriptions no banco:', allSubscriptions);
                        data.subscription_id = undefined;
                    }
                }
                else {
                    console.log('ℹ️ Invoice sem subscription_id (pode ser uma invoice manual)');
                }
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
                const invoice = yield this.prisma.stripeInvoice.create({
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
                            stripeSubscriptionId: 'N/A',
                            plan_name: 'N/A',
                        }
                        : null,
                });
                return { data: invoice };
            }
            catch (error) {
                console.error('❌ Erro ao criar invoice:', error);
                console.error('❌ Dados recebidos:', data);
                throw error;
            }
        });
    }
    updateStripeInvoice(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingInvoice = yield this.prisma.stripeInvoice.findUnique({
                where: { id },
            });
            if (!existingInvoice) {
                throw new common_1.NotFoundException(`Stripe invoice with ID ${id} not found`);
            }
            const updateData = {
                updated_at: new Date(),
            };
            if (data.amount_due !== undefined)
                updateData.amount_due = data.amount_due;
            if (data.amount_paid !== undefined)
                updateData.amount_paid = data.amount_paid;
            if (data.currency !== undefined)
                updateData.currency = data.currency;
            if (data.status !== undefined)
                updateData.status = data.status;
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
            if (data.due_date !== undefined)
                updateData.due_date = data.due_date;
            if (data.paid_at !== undefined)
                updateData.paid_at = data.paid_at;
            if (data.metadata !== undefined)
                updateData.metadata = data.metadata;
            const updatedInvoice = yield this.prisma.stripeInvoice.update({
                where: { id },
                data: updateData,
                include: {
                    customer: true,
                    subscription: true,
                },
            });
            return { data: updatedInvoice };
        });
    }
    deleteStripeInvoice(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingInvoice = yield this.prisma.stripeInvoice.findUnique({
                where: { id },
            });
            if (!existingInvoice) {
                throw new common_1.NotFoundException(`Stripe invoice with ID ${id} not found`);
            }
            yield this.prisma.stripeInvoice.delete({
                where: { id },
            });
            return { message: 'Stripe invoice deleted successfully' };
        });
    }
    getStripePaymentMethods(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            const where = {};
            if (customerId) {
                where.customer_id = customerId;
            }
            const paymentMethods = yield this.prisma.stripePaymentMethod.findMany({
                where,
                include: {
                    customer: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
            return { data: paymentMethods };
        });
    }
    getStripePaymentMethodsFromAPI(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log(`🔍 [StripeService] Buscando métodos de pagamento para customer: ${customerId}`);
            if (!this.stripe) {
                console.warn('⚠️ [StripeService] Stripe não configurado, retornando dados mock');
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
                const paymentMethods = yield this.stripe.paymentMethods.list({
                    customer: customerId,
                    type: 'card',
                });
                console.log(`✅ [StripeService] Encontrados ${paymentMethods.data.length} métodos de pagamento no Stripe`);
                return paymentMethods.data;
            }
            catch (error) {
                console.error('❌ [StripeService] Erro ao buscar métodos de pagamento do Stripe:', error);
                throw error;
            }
        });
    }
    getDefaultPaymentMethodFromStripe(customerId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!this.stripe) {
                console.warn('Stripe não configurado, retornando null');
                return null;
            }
            try {
                const customer = yield this.stripe.customers.retrieve(customerId);
                if (customer.deleted) {
                    return null;
                }
                const defaultPaymentMethodId = (_a = customer.invoice_settings) === null || _a === void 0 ? void 0 : _a.default_payment_method;
                if (defaultPaymentMethodId) {
                    const paymentMethod = yield this.stripe.paymentMethods.retrieve(defaultPaymentMethodId);
                    return paymentMethod;
                }
                return null;
            }
            catch (error) {
                console.error('Erro ao buscar método padrão do Stripe:', error);
                return null;
            }
        });
    }
    getStripePaymentMethod(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const paymentMethod = yield this.prisma.stripePaymentMethod.findUnique({
                where: { id },
                include: {
                    customer: true,
                },
            });
            if (!paymentMethod) {
                throw new common_1.NotFoundException(`Stripe payment method with ID ${id} not found`);
            }
            return { data: paymentMethod };
        });
    }
    getStripePaymentMethodByStripeId(stripePaymentMethodId) {
        return __awaiter(this, void 0, void 0, function* () {
            const paymentMethod = yield this.prisma.stripePaymentMethod.findUnique({
                where: { stripePaymentMethodId: stripePaymentMethodId },
                include: {
                    customer: true,
                },
            });
            if (!paymentMethod) {
                throw new common_1.NotFoundException(`Stripe payment method with Stripe ID ${stripePaymentMethodId} not found`);
            }
            return { data: paymentMethod };
        });
    }
    createStripePaymentMethod(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const customer = yield this.prisma.stripeCustomer.findUnique({
                    where: { id: data.customer_id },
                });
                if (!customer) {
                    throw new Error(`Customer with ID ${data.customer_id} not found for payment method`);
                }
                const now = new Date();
                const paymentMethod = yield this.prisma.stripePaymentMethod.create({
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
            }
            catch (error) {
                throw error;
            }
        });
    }
    updateStripePaymentMethod(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingPaymentMethod = yield this.prisma.stripePaymentMethod.findUnique({
                where: { id },
            });
            if (!existingPaymentMethod) {
                throw new common_1.NotFoundException(`Stripe payment method with ID ${id} not found`);
            }
            const updateData = {
                updated_at: new Date(),
            };
            if (data.type !== undefined)
                updateData.type = data.type;
            if (data.card_brand !== undefined)
                updateData.card_brand = data.card_brand;
            if (data.card_last4 !== undefined)
                updateData.card_last4 = data.card_last4;
            if (data.card_exp_month !== undefined)
                updateData.card_exp_month = data.card_exp_month;
            if (data.card_exp_year !== undefined)
                updateData.card_exp_year = data.card_exp_year;
            if (data.is_default !== undefined)
                updateData.is_default = data.is_default;
            if (data.metadata !== undefined)
                updateData.metadata = data.metadata;
            const updatedPaymentMethod = yield this.prisma.stripePaymentMethod.update({
                where: { id },
                data: updateData,
                include: {
                    customer: true,
                },
            });
            return { data: updatedPaymentMethod };
        });
    }
    deleteStripePaymentMethod(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingPaymentMethod = yield this.prisma.stripePaymentMethod.findUnique({
                where: { id },
            });
            if (!existingPaymentMethod) {
                throw new common_1.NotFoundException(`Stripe payment method with ID ${id} not found`);
            }
            yield this.prisma.stripePaymentMethod.delete({
                where: { id },
            });
            return { message: 'Stripe payment method deleted successfully' };
        });
    }
    cancelSubscription(id_1) {
        return __awaiter(this, arguments, void 0, function* (id, cancelAtPeriodEnd = true) {
            var _a;
            try {
                const subscription = yield this.prisma.stripeSubscription.findUnique({
                    where: { id },
                    include: {
                        customer: true,
                    },
                });
                if (!subscription) {
                    throw new common_1.NotFoundException(`Subscription with ID ${id} not found`);
                }
                let stripeSubscription = null;
                if (this.stripe) {
                    try {
                        stripeSubscription = yield this.stripe.subscriptions.update(subscription.stripeSubscriptionId, {
                            cancel_at_period_end: cancelAtPeriodEnd,
                        });
                    }
                    catch (stripeError) {
                        console.error('Error canceling in Stripe:', stripeError);
                    }
                }
                else {
                    console.warn('Stripe not available, updating database only');
                }
                const updatedSubscription = yield this.prisma.stripeSubscription.update({
                    where: { id },
                    data: {
                        status: (stripeSubscription === null || stripeSubscription === void 0 ? void 0 : stripeSubscription.status) ||
                            (cancelAtPeriodEnd ? 'ACTIVE' : 'canceled'),
                        cancelAtPeriodEnd: (_a = stripeSubscription === null || stripeSubscription === void 0 ? void 0 : stripeSubscription.cancel_at_period_end) !== null && _a !== void 0 ? _a : cancelAtPeriodEnd,
                        canceledAt: (stripeSubscription === null || stripeSubscription === void 0 ? void 0 : stripeSubscription.canceled_at)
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
            }
            catch (error) {
                console.error('Error canceling subscription:', error);
                throw error;
            }
        });
    }
};
exports.StripeService = StripeService;
exports.StripeService = StripeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StripeService);
//# sourceMappingURL=stripe.service.js.map