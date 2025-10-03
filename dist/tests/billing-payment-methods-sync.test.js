"use strict";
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
const testing_1 = require("@nestjs/testing");
const billing_service_1 = require("../src/api/billing/billing.service");
const prisma_service_1 = require("../src/prisma/prisma.service");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
describe('BillingService - Payment Methods Sync', () => {
    let service;
    let prismaService;
    const mockPrismaService = {
        stripeCustomer: {
            findUnique: jest.fn(),
            create: jest.fn(),
        },
        stripePaymentMethod: {
            findFirst: jest.fn(),
            create: jest.fn(),
            updateMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        billingSubscription: {
            findUnique: jest.fn(),
            update: jest.fn(),
            upsert: jest.fn(),
        },
        serviceStatus: {
            upsert: jest.fn(),
        },
        billingInvoice: {
            upsert: jest.fn(),
        },
        billingAccount: {
            upsert: jest.fn(),
        },
        workspace: {
            findUnique: jest.fn(),
            update: jest.fn(),
        },
        billingAlert: {
            create: jest.fn(),
        },
        price: {
            findFirst: jest.fn(),
        },
    };
    const mockConfigService = {
        get: jest.fn().mockReturnValue('test-webhook-secret'),
    };
    beforeEach(() => __awaiter(void 0, void 0, void 0, function* () {
        const module = yield testing_1.Test.createTestingModule({
            providers: [
                billing_service_1.BillingService,
                {
                    provide: prisma_service_1.PrismaService,
                    useValue: mockPrismaService,
                },
                {
                    provide: config_1.ConfigService,
                    useValue: mockConfigService,
                },
                {
                    provide: common_1.Logger,
                    useValue: {
                        log: jest.fn(),
                        error: jest.fn(),
                        warn: jest.fn(),
                    },
                },
            ],
        }).compile();
        service = module.get(billing_service_1.BillingService);
        prismaService = module.get(prisma_service_1.PrismaService);
        service.stripe = {
            customers: {
                retrieve: jest.fn(),
            },
            paymentMethods: {
                list: jest.fn(),
            },
            subscriptions: {
                update: jest.fn(),
            },
        };
    }));
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('handleInvoicePaymentSucceeded', () => {
        it('deve sincronizar métodos de pagamento após pagamento bem-sucedido', () => __awaiter(void 0, void 0, void 0, function* () {
            const mockInvoice = {
                id: 'in_test_123',
                subscription: 'sub_test_123',
                amount_paid: 1000,
                currency: 'usd',
                period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
                period_start: Math.floor(Date.now() / 1000),
            };
            const mockSubscription = {
                id: 'sub_test_123',
                customerId: 'cus_test_123',
                workspaceId: 'workspace_test_123',
            };
            const mockCustomer = {
                id: 'cus_test_123',
                stripeCustomerId: 'cus_stripe_123',
            };
            mockPrismaService.billingSubscription.findUnique.mockResolvedValue(mockSubscription);
            mockPrismaService.stripeCustomer.findUnique.mockResolvedValue(mockCustomer);
            mockPrismaService.billingInvoice.upsert.mockResolvedValue({});
            mockPrismaService.serviceStatus.upsert.mockResolvedValue({});
            const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockResolvedValue({
                synced: 2,
                created: 1,
                updated: 1,
                methods: [],
            });
            yield service.handleInvoicePaymentSucceeded(mockInvoice);
            expect(syncSpy).toHaveBeenCalledWith('cus_stripe_123', 'workspace_test_123');
        }));
        it('não deve falhar o processamento se a sincronização falhar', () => __awaiter(void 0, void 0, void 0, function* () {
            const mockInvoice = {
                id: 'in_test_123',
                subscription: 'sub_test_123',
                amount_paid: 1000,
                currency: 'usd',
                period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
                period_start: Math.floor(Date.now() / 1000),
            };
            const mockSubscription = {
                id: 'sub_test_123',
                customerId: 'cus_test_123',
                workspaceId: 'workspace_test_123',
            };
            const mockCustomer = {
                id: 'cus_test_123',
                stripeCustomerId: 'cus_stripe_123',
            };
            mockPrismaService.billingSubscription.findUnique.mockResolvedValue(mockSubscription);
            mockPrismaService.stripeCustomer.findUnique.mockResolvedValue(mockCustomer);
            mockPrismaService.billingInvoice.upsert.mockResolvedValue({});
            mockPrismaService.serviceStatus.upsert.mockResolvedValue({});
            const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockRejectedValue(new Error('Erro de sincronização'));
            yield expect(service.handleInvoicePaymentSucceeded(mockInvoice)).resolves.not.toThrow();
            expect(syncSpy).toHaveBeenCalledWith('cus_stripe_123', 'workspace_test_123');
        }));
    });
    describe('handleSubscriptionUpdated', () => {
        it('deve sincronizar métodos de pagamento após atualização de plano', () => __awaiter(void 0, void 0, void 0, function* () {
            const mockSubscription = {
                id: 'sub_test_123',
                customer: 'cus_stripe_123',
                status: 'active',
                items: {
                    data: [{
                            id: 'si_test_123',
                            price: { id: 'price_test_123' }
                        }]
                },
                current_period_start: Math.floor(Date.now() / 1000),
                current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
                cancel_at_period_end: false,
            };
            const mockBillingSubscription = {
                id: 'bs_test_123',
                workspaceId: 'workspace_test_123',
                priceId: 'price_old_123',
                price: {
                    stripePriceId: 'price_old_123',
                    unitAmount: 1000,
                    product: { name: 'Plano Antigo' }
                }
            };
            const mockCustomer = {
                id: 'cus_test_123',
                stripeCustomerId: 'cus_stripe_123',
            };
            mockPrismaService.billingSubscription.findUnique.mockResolvedValue(mockBillingSubscription);
            mockPrismaService.stripeCustomer.findUnique.mockResolvedValue(mockCustomer);
            mockPrismaService.price.findFirst.mockResolvedValue({
                id: 'price_new_123',
                unitAmount: 2000,
                product: { name: 'Plano Novo' }
            });
            mockPrismaService.billingSubscription.update.mockResolvedValue({});
            const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockResolvedValue({
                synced: 1,
                created: 0,
                updated: 1,
                methods: [],
            });
            yield service.handleSubscriptionUpdated(mockSubscription);
            expect(syncSpy).toHaveBeenCalledWith('cus_stripe_123', 'workspace_test_123');
        }));
    });
    describe('handleCheckoutSessionCompleted', () => {
        it('deve sincronizar métodos de pagamento após checkout completo', () => __awaiter(void 0, void 0, void 0, function* () {
            const mockSession = {
                id: 'cs_test_123',
                mode: 'subscription',
                subscription: 'sub_test_123',
                metadata: {
                    workspaceId: 'workspace_test_123',
                    priceId: 'price_test_123'
                }
            };
            const mockSubscription = {
                id: 'sub_test_123',
                customer: 'cus_stripe_123',
                current_period_start: Math.floor(Date.now() / 1000),
                current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
                trial_start: null,
                trial_end: null,
            };
            const mockWorkspace = {
                id: 'workspace_test_123',
                createdBy: {
                    id: 'user_test_123',
                    email: 'test@example.com',
                    name: 'Test User'
                }
            };
            mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);
            mockPrismaService.stripeCustomer.findUnique.mockResolvedValue(null);
            mockPrismaService.stripeCustomer.create.mockResolvedValue({});
            mockPrismaService.billingSubscription.upsert.mockResolvedValue({});
            mockPrismaService.billingAccount.upsert.mockResolvedValue({});
            service.stripe.subscriptions.retrieve.mockResolvedValue(mockSubscription);
            service.stripe.customers.retrieve.mockResolvedValue({
                email: 'test@example.com',
                name: 'Test User',
                phone: null,
                address: {},
                metadata: {}
            });
            const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockResolvedValue({
                synced: 1,
                created: 1,
                updated: 0,
                methods: [],
            });
            yield service.handleCheckoutSessionCompleted(mockSession);
            expect(syncSpy).toHaveBeenCalledWith('cus_stripe_123', 'workspace_test_123');
        }));
    });
    describe('syncPaymentMethodsFromStripe', () => {
        it('deve sincronizar métodos de pagamento corretamente', () => __awaiter(void 0, void 0, void 0, function* () {
            const customerId = 'cus_stripe_123';
            const workspaceId = 'workspace_test_123';
            const mockCustomer = {
                id: 'cus_test_123',
                stripeCustomerId: customerId,
            };
            const mockPaymentMethods = [
                {
                    id: 'pm_test_123',
                    type: 'card',
                    card: {
                        brand: 'visa',
                        last4: '4242',
                        exp_month: 12,
                        exp_year: 2025
                    }
                }
            ];
            mockPrismaService.stripeCustomer.findUnique.mockResolvedValue(mockCustomer);
            mockPrismaService.stripePaymentMethod.findFirst.mockResolvedValue(null);
            mockPrismaService.stripePaymentMethod.create.mockResolvedValue({});
            mockPrismaService.stripePaymentMethod.updateMany.mockResolvedValue({});
            service.stripe.paymentMethods.list.mockResolvedValue({
                data: mockPaymentMethods
            });
            const result = yield service.syncPaymentMethodsFromStripe(customerId, workspaceId);
            expect(result).toEqual({
                synced: 1,
                created: 1,
                updated: 0,
                methods: []
            });
            expect(mockPrismaService.stripePaymentMethod.create).toHaveBeenCalledWith({
                data: {
                    stripePaymentMethodId: 'pm_test_123',
                    customerId: 'cus_test_123',
                    type: 'card',
                    cardBrand: 'visa',
                    cardLast4: '4242',
                    cardExpMonth: 12,
                    cardExpYear: 2025,
                    isDefault: true,
                    metadata: {}
                }
            });
        }));
    });
});
//# sourceMappingURL=billing-payment-methods-sync.test.js.map