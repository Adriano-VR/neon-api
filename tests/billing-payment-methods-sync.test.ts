import { Test, TestingModule } from '@nestjs/testing';
import { BillingService } from '../src/api/billing/billing.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

describe('BillingService - Payment Methods Sync', () => {
  let service: BillingService;
  let prismaService: PrismaService;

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: Logger,
          useValue: {
            log: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Mock do Stripe
    (service as any).stripe = {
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
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleInvoicePaymentSucceeded', () => {
    it('deve sincronizar métodos de pagamento após pagamento bem-sucedido', async () => {
      // Arrange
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

      // Mock da função de sincronização
      const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockResolvedValue({
        synced: 2,
        created: 1,
        updated: 1,
        methods: [],
      });

      // Act
      await service.handleInvoicePaymentSucceeded(mockInvoice as any);

      // Assert
      expect(syncSpy).toHaveBeenCalledWith(
        'cus_stripe_123',
        'workspace_test_123'
      );
    });

    it('não deve falhar o processamento se a sincronização falhar', async () => {
      // Arrange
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

      // Mock da função de sincronização para falhar
      const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockRejectedValue(
        new Error('Erro de sincronização')
      );

      // Act & Assert - não deve lançar erro
      await expect(service.handleInvoicePaymentSucceeded(mockInvoice as any)).resolves.not.toThrow();
      expect(syncSpy).toHaveBeenCalledWith(
        'cus_stripe_123',
        'workspace_test_123'
      );
    });
  });

  describe('handleSubscriptionUpdated', () => {
    it('deve sincronizar métodos de pagamento após atualização de plano', async () => {
      // Arrange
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

      // Mock da função de sincronização
      const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockResolvedValue({
        synced: 1,
        created: 0,
        updated: 1,
        methods: [],
      });

      // Act
      await (service as any).handleSubscriptionUpdated(mockSubscription);

      // Assert
      expect(syncSpy).toHaveBeenCalledWith(
        'cus_stripe_123',
        'workspace_test_123'
      );
    });
  });

  describe('handleCheckoutSessionCompleted', () => {
    it('deve sincronizar métodos de pagamento após checkout completo', async () => {
      // Arrange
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

      // Mock do Stripe
      (service as any).stripe.subscriptions.retrieve.mockResolvedValue(mockSubscription);
      (service as any).stripe.customers.retrieve.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test User',
        phone: null,
        address: {},
        metadata: {}
      });

      // Mock da função de sincronização
      const syncSpy = jest.spyOn(service, 'syncPaymentMethodsFromStripe').mockResolvedValue({
        synced: 1,
        created: 1,
        updated: 0,
        methods: [],
      });

      // Act
      await service.handleCheckoutSessionCompleted(mockSession as any);

      // Assert
      expect(syncSpy).toHaveBeenCalledWith(
        'cus_stripe_123',
        'workspace_test_123'
      );
    });
  });

  describe('syncPaymentMethodsFromStripe', () => {
    it('deve sincronizar métodos de pagamento corretamente', async () => {
      // Arrange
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

      (service as any).stripe.paymentMethods.list.mockResolvedValue({
        data: mockPaymentMethods
      });

      // Act
      const result = await service.syncPaymentMethodsFromStripe(customerId, workspaceId);

      // Assert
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
    });
  });
});
