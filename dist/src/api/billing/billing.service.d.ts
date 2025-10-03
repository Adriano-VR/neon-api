import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';
import { StripeService } from '../../stripe/stripe.service';
export declare class BillingService {
    private prisma;
    private configService;
    private stripeService;
    private readonly logger;
    private stripe;
    constructor(prisma: PrismaService, configService: ConfigService, stripeService: StripeService);
    private normalizeInterval;
    createStripeCustomer(workspaceId: string, email: string, name?: string): Promise<Stripe.Response<Stripe.Customer>>;
    createSubscription(workspaceId: string, planId: string, addonIds?: string[]): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: Prisma.JsonValue;
        priceId: string;
        stripeSubscriptionId: string | null;
        stripeCustomerId: string | null;
        status: import("@prisma/client").$Enums.SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        cancelAtPeriodEnd: boolean;
        canceledAt: Date | null;
        trialStart: Date | null;
        trialEnd: Date | null;
    }>;
    createFreeSubscription(workspaceId: string): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: Prisma.JsonValue;
        priceId: string;
        stripeSubscriptionId: string | null;
        stripeCustomerId: string | null;
        status: import("@prisma/client").$Enums.SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        cancelAtPeriodEnd: boolean;
        canceledAt: Date | null;
        trialStart: Date | null;
        trialEnd: Date | null;
    }>;
    convertFreeToPaidSubscription(workspaceId: string, stripeCustomerId: string, stripeSubscriptionId: string, newPriceId: string): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: Prisma.JsonValue;
        priceId: string;
        stripeSubscriptionId: string | null;
        stripeCustomerId: string | null;
        status: import("@prisma/client").$Enums.SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        cancelAtPeriodEnd: boolean;
        canceledAt: Date | null;
        trialStart: Date | null;
        trialEnd: Date | null;
    }>;
    addAddonsToSubscription(subscriptionId: string, addonIds: string[]): Promise<void>;
    createMarketplaceProduct(data: {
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
    }): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        type: import("@prisma/client").$Enums.ProductType;
        isActive: boolean;
        metadata: Prisma.JsonValue;
        price: number;
        currency: string;
        slug: string;
        description: string | null;
        interval: import("@prisma/client").$Enums.BillingInterval | null;
        category: string | null;
        rating: number;
        pricingType: import("@prisma/client").$Enums.PricingType;
        trialDays: number;
        entityId: string;
        commissionRate: number;
        isPublished: boolean;
        creatorId: string;
    }>;
    processMarketplaceOrder(data: {
        productId: string;
        buyerId: string;
        buyerWorkspaceId: string;
        paymentMethodId?: string;
    }): Promise<{
        order: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: Prisma.JsonValue;
            productId: string;
            currency: string;
            status: import("@prisma/client").$Enums.OrderStatus;
            amount: number;
            paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
            buyerId: string;
            buyerWorkspaceId: string;
            stripePaymentIntentId: string | null;
        };
        paymentIntent: Stripe.Response<Stripe.PaymentIntent>;
    }>;
    private processMarketplaceSplit;
    suspendServicesForNonPayment(workspaceId: string): Promise<void>;
    reactivateServices(workspaceId: string): Promise<void>;
    getFinancialReport(workspaceId: string, startDate: Date, endDate: Date): Promise<{
        period: {
            startDate: Date;
            endDate: Date;
        };
        billing: {
            totalRevenue: number;
            totalExpenses: number;
            netRevenue: number;
            transactions: number;
        };
        marketplace: {
            totalRevenue: number;
            totalCommissions: number;
            netRevenue: number;
            transactions: number;
        };
        summary: {
            totalRevenue: number;
            totalExpenses: number;
            netRevenue: number;
        };
    }>;
    private mapStripeStatus;
    private mapInvoiceStatus;
    private mapPaymentStatus;
    createCheckoutSession(data: {
        workspaceId: string;
        priceId: string;
        successUrl: string;
        cancelUrl: string;
        customerEmail?: string;
    }): Promise<{
        id: string;
        url: string | null;
        status: Stripe.Checkout.Session.Status | null;
    }>;
    handleStripeWebhook(event: Stripe.Event): Promise<void>;
    handlePaymentMethodAttached(paymentMethod: Stripe.PaymentMethod): Promise<void>;
    handleCheckoutSessionCompleted(session: Stripe.Checkout.Session): Promise<void>;
    handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void>;
    handleInvoiceCreated(invoice: Stripe.Invoice): Promise<void>;
    private handleInvoiceFinalized;
    private handleInvoiceUpdated;
    handleInvoicePaymentSucceeded(invoice: Stripe.Invoice): Promise<void>;
    private handleInvoicePaymentFailed;
    private handleSubscriptionUpdated;
    private handleSubscriptionDeleted;
    private mapStripeSubscriptionStatus;
    private handleSubscriptionCancellationScheduled;
    private handleSubscriptionDowngradeEffective;
    private calculateAvailableBalance;
    private handleInvoicePaid;
    private handleInvoicePaymentPaid;
    private handleChargeSucceeded;
    private handlePaymentIntentSucceeded;
    private handlePaymentIntentCreated;
    private handleInvoiceItemCreated;
    getPlans(workspaceId?: string): Promise<({
        addons: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            metadata: Prisma.JsonValue;
            price: number;
            productId: string;
            currency: string;
            description: string | null;
            interval: string | null;
        }[];
        prices: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            type: import("@prisma/client").$Enums.PriceType;
            metadata: Prisma.JsonValue;
            productId: string;
            active: boolean;
            stripePriceId: string | null;
            currency: string;
            unitAmount: number;
            unitAmountDecimal: string;
            billingScheme: import("@prisma/client").$Enums.BillingScheme;
            customUnitAmount: Prisma.JsonValue | null;
            lookupKey: string | null;
            nickname: string | null;
            recurring: Prisma.JsonValue | null;
            tiersMode: import("@prisma/client").$Enums.TiersMode | null;
            transformQuantity: Prisma.JsonValue | null;
            taxBehavior: import("@prisma/client").$Enums.TaxBehavior;
            transferLookupKey: boolean;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        metadata: Prisma.JsonValue;
        active: boolean;
        slug: string;
        description: string | null;
        stripeProductId: string | null;
        images: Prisma.JsonValue;
        marketingFeatures: Prisma.JsonValue;
        packageDimensions: Prisma.JsonValue | null;
        shippable: boolean | null;
        statementDescriptor: string | null;
        unitLabel: string | null;
        url: string | null;
        taxCode: string | null;
        limits: Prisma.JsonValue;
    })[]>;
    getWorkspaceBillingData(workspaceId: string): Promise<{
        subscription: {
            id: string;
            status: string;
            plan: {
                name: string;
                price: number;
                interval: string;
            };
            currentPeriodStart: string;
            currentPeriodEnd: string;
            cancelAtPeriodEnd: boolean;
            trialStart: string | undefined;
            trialEnd: string | undefined;
            metadata: any;
            stripeCustomerId: string | null;
            stripeSubscriptionId: string | null;
        } | null;
        scheduledDowngrades: {
            isScheduled: boolean;
            scheduledAt: any;
            effectiveDate: any;
            currentPlan: string;
            newPlan: any;
            immediateEffect: boolean;
        } | {
            isScheduled: boolean;
            scheduledAt?: undefined;
            effectiveDate?: undefined;
            currentPlan?: undefined;
            newPlan?: undefined;
            immediateEffect?: undefined;
        } | null;
        invoices: {
            id: string;
            amount: number;
            status: string;
            dueDate: string | undefined;
            paidAt: string | undefined;
            hostedInvoiceUrl: string | null;
        }[];
        usage: {
            agents: {
                current: any;
                limit: any;
            };
            squads: {
                current: any;
                limit: any;
            };
            agentsPerSquad: {
                current: number;
                limit: any;
            };
            whatsappWeb: {
                current: number;
                limit: any;
            };
            whatsappAPI: {
                current: number;
                limit: any;
            };
            webchat: {
                current: number;
                limit: any;
            };
            credentials: {
                current: any;
                limit: any;
            };
            flows: {
                current: any;
                limit: any;
            };
            flowSteps: {
                current: number;
                limit: any;
            };
            projects: {
                current: any;
                limit: any;
            };
            contacts: {
                current: any;
                limit: any;
            };
            monthlyCredits: {
                current: number;
                limit: any;
            };
            conversations: {
                current: number;
                limit: any;
            };
            storage: {
                current: number;
                limit: any;
            };
            modelsWithOwnKeys: {
                current: number;
                limit: any;
            };
            modelsWithCredits: {
                current: number;
                limit: any;
            };
            creditPackages: {
                current: number;
                limit: any;
            };
        };
        alerts: {
            id: string;
            type: string;
            title: string | null;
            message: string;
            severity: string;
            createdAt: string;
        }[];
        paymentMethods: {
            id: any;
            stripePaymentMethodId: any;
            customerId: any;
            type: any;
            cardBrand: any;
            cardLast4: any;
            cardExpMonth: any;
            cardExpYear: any;
            isDefault: any;
            metadata: any;
            createdAt: any;
            updatedAt: any;
            customer: any;
        }[];
        defaultPaymentMethod: {
            id: any;
            stripePaymentMethodId: any;
            customerId: any;
            type: any;
            cardBrand: any;
            cardLast4: any;
            cardExpMonth: any;
            cardExpYear: any;
            isDefault: any;
            metadata: any;
            createdAt: any;
            updatedAt: any;
            customer: any;
        } | null;
    }>;
    getScheduledDowngrades(workspaceId: string): Promise<{
        isScheduled: boolean;
        scheduledAt: any;
        effectiveDate: any;
        currentPlan: string;
        newPlan: any;
        immediateEffect: boolean;
    } | {
        isScheduled: boolean;
        scheduledAt?: undefined;
        effectiveDate?: undefined;
        currentPlan?: undefined;
        newPlan?: undefined;
        immediateEffect?: undefined;
    } | null>;
    getServiceStatus(workspaceId: string): Promise<{
        alerts: {
            id: string;
            workspaceId: string;
            createdAt: Date;
            type: import("@prisma/client").$Enums.AlertType;
            metadata: Prisma.JsonValue;
            message: string;
            title: string | null;
            severity: import("@prisma/client").$Enums.AlertSeverity;
            isResolved: boolean;
            serviceStatusId: string | null;
        }[];
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: Prisma.JsonValue;
        subscriptionStatus: import("@prisma/client").$Enums.SubscriptionStatus;
        billingStatus: import("@prisma/client").$Enums.BillingStatus;
        isSuspended: boolean;
        suspendedAt: Date | null;
        suspendedReason: string | null;
        lastPaymentDate: Date | null;
        nextPaymentDate: Date | null;
    }>;
    getBillingAlerts(workspaceId: string, isResolved?: boolean): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        type: import("@prisma/client").$Enums.AlertType;
        metadata: Prisma.JsonValue;
        message: string;
        title: string | null;
        severity: import("@prisma/client").$Enums.AlertSeverity;
        isResolved: boolean;
        serviceStatusId: string | null;
    }[]>;
    resolveAlert(alertId: string): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        type: import("@prisma/client").$Enums.AlertType;
        metadata: Prisma.JsonValue;
        message: string;
        title: string | null;
        severity: import("@prisma/client").$Enums.AlertSeverity;
        isResolved: boolean;
        serviceStatusId: string | null;
    }>;
    getInvoices(subscriptionId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: Prisma.JsonValue;
        currency: string;
        status: import("@prisma/client").$Enums.InvoiceStatus;
        subscriptionId: string;
        stripeInvoiceId: string | null;
        amountDue: number;
        amountPaid: number;
        billingReason: string | null;
        invoicePdf: string | null;
        hostedInvoiceUrl: string | null;
        paymentIntent: string | null;
        paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
        dueDate: Date | null;
        paidAt: Date | null;
    }[]>;
    scheduleDowngrade(workspaceId: string, newPriceId: string): Promise<{
        success: boolean;
        scheduledDate: Date;
        currentPlan: string;
        newPlan: string;
    }>;
    cancelSubscription(subscriptionId: string): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: Prisma.JsonValue;
        priceId: string;
        stripeSubscriptionId: string | null;
        stripeCustomerId: string | null;
        status: import("@prisma/client").$Enums.SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        cancelAtPeriodEnd: boolean;
        canceledAt: Date | null;
        trialStart: Date | null;
        trialEnd: Date | null;
    }>;
    processStripeWebhook(rawBody: any, signature: string, webhookSecret: string): Promise<boolean>;
    private getCustomerPortalProductsConfig;
    interceptSubscriptionChange(workspaceId: string, newPriceId: string): Promise<{
        allowed: boolean;
        changeType: string;
        willHaveProrata: boolean;
        noProrata: boolean;
    }>;
    createCustomerPortalSession(workspaceId: string, returnUrl: string): Promise<{
        id: string;
        url: string;
    }>;
    processWebhookInDevelopmentMode(rawBody: any): Promise<boolean>;
    createPaymentMethod(data: {
        stripeCustomerId: string;
        type: string;
        cardBrand?: string;
        cardLast4?: string;
        cardExpMonth?: number;
        cardExpYear?: number;
        isDefault?: boolean;
        metadata?: Record<string, any>;
    }): Promise<{
        customer: {
            id: string;
            name: string | null;
            email: string;
            phone: string | null;
            createdAt: Date;
            updatedAt: Date;
            metadata: Prisma.JsonValue | null;
            stripeCustomerId: string;
            userId: string;
            address: Prisma.JsonValue | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        metadata: Prisma.JsonValue | null;
        customerId: string;
        stripePaymentMethodId: string;
        cardBrand: string | null;
        cardLast4: string | null;
        cardExpMonth: number | null;
        cardExpYear: number | null;
        isDefault: boolean;
    }>;
    getCustomerPaymentMethods(customerId: string): Promise<({
        customer: {
            id: string;
            name: string | null;
            email: string;
            stripeCustomerId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        metadata: Prisma.JsonValue | null;
        customerId: string;
        stripePaymentMethodId: string;
        cardBrand: string | null;
        cardLast4: string | null;
        cardExpMonth: number | null;
        cardExpYear: number | null;
        isDefault: boolean;
    })[]>;
    updatePaymentMethod(paymentMethodId: string, data: {
        isDefault?: boolean;
        metadata?: Record<string, any>;
    }): Promise<{
        customer: {
            id: string;
            name: string | null;
            email: string;
            stripeCustomerId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        metadata: Prisma.JsonValue | null;
        customerId: string;
        stripePaymentMethodId: string;
        cardBrand: string | null;
        cardLast4: string | null;
        cardExpMonth: number | null;
        cardExpYear: number | null;
        isDefault: boolean;
    }>;
    deletePaymentMethod(paymentMethodId: string): Promise<{
        customer: {
            id: string;
            name: string | null;
            email: string;
            stripeCustomerId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        metadata: Prisma.JsonValue | null;
        customerId: string;
        stripePaymentMethodId: string;
        cardBrand: string | null;
        cardLast4: string | null;
        cardExpMonth: number | null;
        cardExpYear: number | null;
        isDefault: boolean;
    }>;
    setDefaultPaymentMethod(paymentMethodId: string): Promise<{
        customer: {
            id: string;
            name: string | null;
            email: string;
            stripeCustomerId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        metadata: Prisma.JsonValue | null;
        customerId: string;
        stripePaymentMethodId: string;
        cardBrand: string | null;
        cardLast4: string | null;
        cardExpMonth: number | null;
        cardExpYear: number | null;
        isDefault: boolean;
    }>;
    getDefaultPaymentMethod(customerId: string): Promise<({
        customer: {
            id: string;
            name: string | null;
            email: string;
            stripeCustomerId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        metadata: Prisma.JsonValue | null;
        customerId: string;
        stripePaymentMethodId: string;
        cardBrand: string | null;
        cardLast4: string | null;
        cardExpMonth: number | null;
        cardExpYear: number | null;
        isDefault: boolean;
    }) | null>;
    createOrUpdateStripeCustomer(data: {
        stripeCustomerId: string;
        workspaceId: string;
        email?: string;
        name?: string;
        phone?: string;
        address?: any;
        metadata?: any;
    }): Promise<{
        id: string;
        name: string | null;
        email: string;
        phone: string | null;
        createdAt: Date;
        updatedAt: Date;
        metadata: Prisma.JsonValue | null;
        stripeCustomerId: string;
        userId: string;
        address: Prisma.JsonValue | null;
    }>;
    syncPaymentMethodsFromStripe(customerId: string, workspaceId: string): Promise<{
        synced: number;
        created: number;
        updated: number;
        methods: any[];
    }>;
}
