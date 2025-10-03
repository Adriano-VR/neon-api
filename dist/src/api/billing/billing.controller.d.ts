import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';
import { BillingService } from './billing.service';
import { AddAddonsDto, AlertsQueryDto, BillingQueryDto, CreateCheckoutSessionDto, CreateSubscriptionDto, CreatePaymentMethodDto, UpdatePaymentMethodDto, PaymentMethodParamsDto, CustomerPaymentMethodsQueryDto, ResolveAlertParamsDto, SubscriptionParamsDto, WorkspaceParamsDto } from './dto';
export declare class BillingController {
    private billingService;
    private prisma;
    private configService;
    private readonly logger;
    private stripe;
    constructor(billingService: BillingService, prisma: PrismaService, configService: ConfigService);
    createSubscription(data: CreateSubscriptionDto): Promise<{
        success: boolean;
        data: {
            id: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue;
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
        };
        message: string;
    }>;
    getPlans(query: BillingQueryDto): Promise<{
        success: boolean;
        data: ({
            addons: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                metadata: import("@prisma/client/runtime/library").JsonValue;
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
                metadata: import("@prisma/client/runtime/library").JsonValue;
                productId: string;
                active: boolean;
                stripePriceId: string | null;
                currency: string;
                unitAmount: number;
                unitAmountDecimal: string;
                billingScheme: import("@prisma/client").$Enums.BillingScheme;
                customUnitAmount: import("@prisma/client/runtime/library").JsonValue | null;
                lookupKey: string | null;
                nickname: string | null;
                recurring: import("@prisma/client/runtime/library").JsonValue | null;
                tiersMode: import("@prisma/client").$Enums.TiersMode | null;
                transformQuantity: import("@prisma/client/runtime/library").JsonValue | null;
                taxBehavior: import("@prisma/client").$Enums.TaxBehavior;
                transferLookupKey: boolean;
            }[];
        } & {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            active: boolean;
            slug: string;
            description: string | null;
            stripeProductId: string | null;
            images: import("@prisma/client/runtime/library").JsonValue;
            marketingFeatures: import("@prisma/client/runtime/library").JsonValue;
            packageDimensions: import("@prisma/client/runtime/library").JsonValue | null;
            shippable: boolean | null;
            statementDescriptor: string | null;
            unitLabel: string | null;
            url: string | null;
            taxCode: string | null;
            limits: import("@prisma/client/runtime/library").JsonValue;
        })[];
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    createCheckoutSession(data: CreateCheckoutSessionDto): Promise<{
        success: boolean;
        data: {
            id: string;
            url: string;
            status: string;
        };
        message: string;
    } | {
        success: boolean;
        data: {
            id: string;
            url: string | null;
            status: Stripe.Checkout.Session.Status | null;
        };
        message: string;
    }>;
    getWorkspaceBillingData(params: WorkspaceParamsDto): Promise<{
        success: boolean;
        data: {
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
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    addAddonsToSubscription(params: SubscriptionParamsDto, data: AddAddonsDto): Promise<{
        success: boolean;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message?: undefined;
    }>;
    cancelSubscription(params: SubscriptionParamsDto): Promise<{
        success: boolean;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message?: undefined;
    }>;
    getServiceStatus(params: WorkspaceParamsDto): Promise<{
        success: boolean;
        data: {
            alerts: {
                id: string;
                workspaceId: string;
                createdAt: Date;
                type: import("@prisma/client").$Enums.AlertType;
                metadata: import("@prisma/client/runtime/library").JsonValue;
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
            metadata: import("@prisma/client/runtime/library").JsonValue;
            subscriptionStatus: import("@prisma/client").$Enums.SubscriptionStatus;
            billingStatus: import("@prisma/client").$Enums.BillingStatus;
            isSuspended: boolean;
            suspendedAt: Date | null;
            suspendedReason: string | null;
            lastPaymentDate: Date | null;
            nextPaymentDate: Date | null;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    reactivateServices(params: WorkspaceParamsDto): Promise<{
        success: boolean;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message?: undefined;
    }>;
    createCustomerPortalSession(data: {
        workspaceId: string;
        returnUrl: string;
    }): Promise<{
        success: boolean;
        data: {
            id: string;
            url: string;
        };
        message: string;
    }>;
    handleStripeWebhook(req: Request & {
        rawBody: Buffer;
    }, signature: string): Promise<{
        success: boolean;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message?: undefined;
    }>;
    getBillingAlerts(params: WorkspaceParamsDto, query: AlertsQueryDto): Promise<{
        success: boolean;
        data: {
            id: string;
            workspaceId: string;
            createdAt: Date;
            type: import("@prisma/client").$Enums.AlertType;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            message: string;
            title: string | null;
            severity: import("@prisma/client").$Enums.AlertSeverity;
            isResolved: boolean;
            serviceStatusId: string | null;
        }[];
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    resolveAlert(params: ResolveAlertParamsDto): Promise<{
        success: boolean;
        data: {
            id: string;
            workspaceId: string;
            createdAt: Date;
            type: import("@prisma/client").$Enums.AlertType;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            message: string;
            title: string | null;
            severity: import("@prisma/client").$Enums.AlertSeverity;
            isResolved: boolean;
            serviceStatusId: string | null;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getInvoices(params: SubscriptionParamsDto): Promise<{
        success: boolean;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue;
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
        }[];
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    createPaymentMethod(data: CreatePaymentMethodDto): Promise<{
        success: boolean;
        data: {
            customer: {
                id: string;
                name: string | null;
                email: string;
                phone: string | null;
                createdAt: Date;
                updatedAt: Date;
                metadata: import("@prisma/client/runtime/library").JsonValue | null;
                stripeCustomerId: string;
                userId: string;
                address: import("@prisma/client/runtime/library").JsonValue | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            type: string;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            customerId: string;
            stripePaymentMethodId: string;
            cardBrand: string | null;
            cardLast4: string | null;
            cardExpMonth: number | null;
            cardExpYear: number | null;
            isDefault: boolean;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getCustomerPaymentMethods(query: CustomerPaymentMethodsQueryDto): Promise<{
        success: boolean;
        data: ({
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
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            customerId: string;
            stripePaymentMethodId: string;
            cardBrand: string | null;
            cardLast4: string | null;
            cardExpMonth: number | null;
            cardExpYear: number | null;
            isDefault: boolean;
        })[];
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    updatePaymentMethod(params: PaymentMethodParamsDto, data: UpdatePaymentMethodDto): Promise<{
        success: boolean;
        data: {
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
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            customerId: string;
            stripePaymentMethodId: string;
            cardBrand: string | null;
            cardLast4: string | null;
            cardExpMonth: number | null;
            cardExpYear: number | null;
            isDefault: boolean;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    deletePaymentMethod(params: PaymentMethodParamsDto): Promise<{
        success: boolean;
        data: {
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
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            customerId: string;
            stripePaymentMethodId: string;
            cardBrand: string | null;
            cardLast4: string | null;
            cardExpMonth: number | null;
            cardExpYear: number | null;
            isDefault: boolean;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    setDefaultPaymentMethod(params: PaymentMethodParamsDto): Promise<{
        success: boolean;
        data: {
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
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            customerId: string;
            stripePaymentMethodId: string;
            cardBrand: string | null;
            cardLast4: string | null;
            cardExpMonth: number | null;
            cardExpYear: number | null;
            isDefault: boolean;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getDefaultPaymentMethod(query: CustomerPaymentMethodsQueryDto): Promise<{
        success: boolean;
        data: ({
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
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            customerId: string;
            stripePaymentMethodId: string;
            cardBrand: string | null;
            cardLast4: string | null;
            cardExpMonth: number | null;
            cardExpYear: number | null;
            isDefault: boolean;
        }) | null;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    syncPaymentMethodsFromStripe(data: {
        customerId: string;
        workspaceId: string;
    }): Promise<{
        success: boolean;
        data: {
            synced: number;
            created: number;
            updated: number;
            methods: any[];
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
}
