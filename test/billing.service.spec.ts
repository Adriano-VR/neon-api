import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BillingService } from '../src/api/billing/billing.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('BillingService', () => {
  let service: BillingService;
  let prismaService: PrismaService;
  let configService: ConfigService;

  const mockPrismaService = {
    workspace: {
      findUnique: jest.fn(),
    },
    billingPlan: {
      findUnique: jest.fn(),
    },
    billingSubscription: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    billingAccount: {
      create: jest.fn(),
    },
    serviceStatus: {
      create: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    billingInvoice: {
      upsert: jest.fn(),
    },
    billingAlert: {
      create: jest.fn(),
      updateMany: jest.fn(),
    },
    marketplaceProduct: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
    marketplaceOrder: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    marketplaceTransaction: {
      create: jest.fn(),
    },
    creatorPayout: {
      create: jest.fn(),
    },
    billingTransaction: {
      findMany: jest.fn(),
    },
  };

  const mockStripe = {
    customers: {
      create: jest.fn(),
    },
    prices: {
      create: jest.fn(),
    },
    subscriptions: {
      create: jest.fn(),
      update: jest.fn(),
    },
    subscriptionItems: {
      create: jest.fn(),
    },
    paymentIntents: {
      create: jest.fn(),
    },
    webhooks: {
      constructEvent: jest.fn(),
    },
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
          useValue: {
            get: jest.fn().mockReturnValue('test-stripe-key'),
          },
        },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
    prismaService = module.get<PrismaService>(PrismaService);
    configService = module.get<ConfigService>(ConfigService);

    // Mock Stripe
    (service as any).stripe = mockStripe;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createStripeCustomer', () => {
    it('should create a Stripe customer successfully', async () => {
      const workspaceId = 'workspace-123';
      const email = 'test@example.com';
      const name = 'Test Workspace';

      const mockCustomer = {
        id: 'cus_test123',
        email,
        name,
        metadata: { workspaceId },
      };

      mockStripe.customers.create.mockResolvedValue(mockCustomer);

      const result = await service.createStripeCustomer(
        workspaceId,
        email,
        name,
      );

      expect(mockStripe.customers.create).toHaveBeenCalledWith({
        email,
        name,
        metadata: { workspaceId },
      });
      expect(result).toEqual(mockCustomer);
    });

    it('should throw error when Stripe customer creation fails', async () => {
      const workspaceId = 'workspace-123';
      const email = 'test@example.com';

      mockStripe.customers.create.mockRejectedValue(new Error('Stripe error'));

      await expect(
        service.createStripeCustomer(workspaceId, email),
      ).rejects.toThrow('Stripe error');
    });
  });

  describe('createSubscription', () => {
    it('should create a subscription successfully', async () => {
      const workspaceId = 'workspace-123';
      const planId = 'plan-123';
      const addonIds = ['addon-1', 'addon-2'];

      const mockWorkspace = {
        id: workspaceId,
        name: 'Test Workspace',
        subscription: null,
        createdBy: { email: 'test@example.com' },
      };

      const mockPlan = {
        id: planId,
        name: 'Pro Plan',
        price: 99.99,
        currency: 'USD',
        interval: 'MONTHLY',
        trialDays: 14,
      };

      const mockCustomer = { id: 'cus_test123' };
      const mockPrice = { id: 'price_test123' };
      const mockStripeSubscription = {
        id: 'sub_test123',
        status: 'active',
        current_period_start: 1640995200,
        current_period_end: 1643673600,
        trial_start: null,
        trial_end: null,
      };

      const mockSubscription = {
        id: 'subscription-123',
        workspaceId,
        planId,
        stripeSubscriptionId: mockStripeSubscription.id,
        stripeCustomerId: mockCustomer.id,
        status: 'ACTIVE',
      };

      mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);
      mockPrismaService.billingPlan.findUnique.mockResolvedValue(mockPlan);
      mockStripe.customers.create.mockResolvedValue(mockCustomer);
      mockStripe.prices.create.mockResolvedValue(mockPrice);
      mockStripe.subscriptions.create.mockResolvedValue(mockStripeSubscription);
      mockPrismaService.billingSubscription.create.mockResolvedValue(
        mockSubscription,
      );
      mockPrismaService.billingAccount.create.mockResolvedValue({});
      mockPrismaService.serviceStatus.create.mockResolvedValue({});

      const result = await service.createSubscription(
        workspaceId,
        planId,
        addonIds,
      );

      expect(mockPrismaService.workspace.findUnique).toHaveBeenCalledWith({
        where: { id: workspaceId },
        include: { subscription: true },
      });
      expect(mockPrismaService.billingPlan.findUnique).toHaveBeenCalledWith({
        where: { id: planId },
      });
      expect(mockStripe.customers.create).toHaveBeenCalled();
      expect(mockStripe.prices.create).toHaveBeenCalled();
      expect(mockStripe.subscriptions.create).toHaveBeenCalled();
      expect(mockPrismaService.billingSubscription.create).toHaveBeenCalled();
      expect(mockPrismaService.billingAccount.create).toHaveBeenCalled();
      expect(mockPrismaService.serviceStatus.create).toHaveBeenCalled();
      expect(result).toEqual(mockSubscription);
    });

    it('should throw error when workspace not found', async () => {
      const workspaceId = 'workspace-123';
      const planId = 'plan-123';

      mockPrismaService.workspace.findUnique.mockResolvedValue(null);

      await expect(
        service.createSubscription(workspaceId, planId),
      ).rejects.toThrow('Workspace não encontrado');
    });

    it('should throw error when plan not found', async () => {
      const workspaceId = 'workspace-123';
      const planId = 'plan-123';

      const mockWorkspace = {
        id: workspaceId,
        name: 'Test Workspace',
        subscription: null,
        createdBy: { email: 'test@example.com' },
      };

      mockPrismaService.workspace.findUnique.mockResolvedValue(mockWorkspace);
      mockPrismaService.billingPlan.findUnique.mockResolvedValue(null);

      await expect(
        service.createSubscription(workspaceId, planId),
      ).rejects.toThrow('Plano não encontrado');
    });
  });

  describe('createMarketplaceProduct', () => {
    it('should create a marketplace product successfully', async () => {
      const productData = {
        name: 'Test Agent',
        description: 'Test Description',
        type: 'AGENT' as const,
        entityId: 'agent-123',
        creatorId: 'creator-123',
        workspaceId: 'workspace-123',
        pricingType: 'SUBSCRIPTION' as const,
        price: 29.99,
        currency: 'USD',
        interval: 'MONTHLY' as const,
        trialDays: 7,
        commissionRate: 0.1,
      };

      const mockProduct = {
        id: 'product-123',
        ...productData,
      };

      mockPrismaService.marketplaceProduct.create.mockResolvedValue(
        mockProduct,
      );

      const result = await service.createMarketplaceProduct(productData);

      expect(mockPrismaService.marketplaceProduct.create).toHaveBeenCalledWith({
        data: productData,
      });
      expect(result).toEqual(mockProduct);
    });
  });

  describe('processMarketplaceOrder', () => {
    it('should process marketplace order successfully', async () => {
      const orderData = {
        productId: 'product-123',
        buyerId: 'buyer-123',
        buyerWorkspaceId: 'workspace-123',
        paymentMethodId: 'pm_test123',
      };

      const mockProduct = {
        id: 'product-123',
        name: 'Test Product',
        price: 29.99,
        currency: 'USD',
        creator: { id: 'creator-123' },
      };

      const mockPaymentIntent = {
        id: 'pi_test123',
        status: 'succeeded',
      };

      const mockOrder = {
        id: 'order-123',
        productId: orderData.productId,
        buyerId: orderData.buyerId,
        buyerWorkspaceId: orderData.buyerWorkspaceId,
        stripePaymentIntentId: mockPaymentIntent.id,
        amount: mockProduct.price,
        currency: mockProduct.currency,
        status: 'PENDING',
        paymentStatus: 'PROCESSING',
      };

      mockPrismaService.marketplaceProduct.findUnique.mockResolvedValue(
        mockProduct,
      );
      mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);
      mockPrismaService.marketplaceOrder.create.mockResolvedValue(mockOrder);

      const result = await service.processMarketplaceOrder(orderData);

      expect(
        mockPrismaService.marketplaceProduct.findUnique,
      ).toHaveBeenCalledWith({
        where: { id: orderData.productId },
        include: { creator: true },
      });
      expect(mockStripe.paymentIntents.create).toHaveBeenCalled();
      expect(mockPrismaService.marketplaceOrder.create).toHaveBeenCalled();
      expect(result).toEqual({
        order: mockOrder,
        paymentIntent: mockPaymentIntent,
      });
    });

    it('should throw error when product not found', async () => {
      const orderData = {
        productId: 'product-123',
        buyerId: 'buyer-123',
        buyerWorkspaceId: 'workspace-123',
      };

      mockPrismaService.marketplaceProduct.findUnique.mockResolvedValue(null);

      await expect(service.processMarketplaceOrder(orderData)).rejects.toThrow(
        'Produto não encontrado',
      );
    });
  });

  describe('suspendServicesForNonPayment', () => {
    it('should suspend services successfully', async () => {
      const workspaceId = 'workspace-123';

      const mockServiceStatus = {
        id: 'status-123',
        workspaceId,
      };

      mockPrismaService.serviceStatus.findUnique.mockResolvedValue(
        mockServiceStatus,
      );
      mockPrismaService.serviceStatus.update.mockResolvedValue({});
      mockPrismaService.billingAlert.create.mockResolvedValue({});

      await service.suspendServicesForNonPayment(workspaceId);

      expect(mockPrismaService.serviceStatus.update).toHaveBeenCalledWith({
        where: { workspaceId },
        data: {
          isSuspended: true,
          suspendedAt: expect.any(Date),
          suspendedReason: 'Falha no pagamento da assinatura',
          billingStatus: 'SUSPENDED',
        },
      });
      expect(mockPrismaService.billingAlert.create).toHaveBeenCalled();
    });
  });

  describe('reactivateServices', () => {
    it('should reactivate services successfully', async () => {
      const workspaceId = 'workspace-123';

      mockPrismaService.serviceStatus.update.mockResolvedValue({});
      mockPrismaService.billingAlert.updateMany.mockResolvedValue({});

      await service.reactivateServices(workspaceId);

      expect(mockPrismaService.serviceStatus.update).toHaveBeenCalledWith({
        where: { workspaceId },
        data: {
          isSuspended: false,
          suspendedAt: null,
          suspendedReason: null,
          billingStatus: 'ACTIVE',
        },
      });
      expect(mockPrismaService.billingAlert.updateMany).toHaveBeenCalled();
    });
  });

  describe('getFinancialReport', () => {
    it('should generate financial report successfully', async () => {
      const workspaceId = 'workspace-123';
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-12-31');

      const mockTransactions = [
        { type: 'CHARGE', amount: 100 },
        { type: 'CHARGE', amount: 200 },
        { type: 'DEBIT', amount: 50 },
      ];

      const mockMarketplaceTransactions = [
        { type: 'SALE', amount: 150 },
        { type: 'COMMISSION', amount: 15 },
      ];

      mockPrismaService.billingTransaction.findMany
        .mockResolvedValueOnce(mockTransactions)
        .mockResolvedValueOnce(mockMarketplaceTransactions);

      const result = await service.getFinancialReport(
        workspaceId,
        startDate,
        endDate,
      );

      expect(
        mockPrismaService.billingTransaction.findMany,
      ).toHaveBeenCalledTimes(2);
      expect(result).toHaveProperty('period');
      expect(result).toHaveProperty('billing');
      expect(result).toHaveProperty('marketplace');
      expect(result).toHaveProperty('summary');
      expect(result.billing.totalRevenue).toBe(300);
      expect(result.billing.totalExpenses).toBe(50);
      expect(result.marketplace.totalRevenue).toBe(150);
      expect(result.marketplace.totalCommissions).toBe(15);
    });
  });

  describe('handleStripeWebhook', () => {
    it('should handle payment succeeded event', async () => {
      const mockEvent = {
        type: 'invoice.payment_succeeded',
        data: {
          object: {
            id: 'in_test123',
            subscription: 'sub_test123',
            amount_due: 1000,
            amount_paid: 1000,
            currency: 'usd',
            status: 'paid',
            payment_intent: 'pi_test123',
          },
        },
      };

      const mockSubscription = {
        id: 'subscription-123',
        workspaceId: 'workspace-123',
      };

      mockPrismaService.billingSubscription.findFirst.mockResolvedValue(
        mockSubscription,
      );
      mockPrismaService.billingInvoice.upsert.mockResolvedValue({});
      mockPrismaService.serviceStatus.update.mockResolvedValue({});

      await service.handleStripeWebhook(mockEvent as any);

      expect(
        mockPrismaService.billingSubscription.findFirst,
      ).toHaveBeenCalled();
      expect(mockPrismaService.billingInvoice.upsert).toHaveBeenCalled();
      expect(mockPrismaService.serviceStatus.update).toHaveBeenCalled();
    });

    it('should handle payment failed event', async () => {
      const mockEvent = {
        type: 'invoice.payment_failed',
        data: {
          object: {
            id: 'in_test123',
            subscription: 'sub_test123',
            amount_due: 1000,
            amount_paid: 0,
            currency: 'usd',
            status: 'open',
            payment_intent: 'pi_test123',
          },
        },
      };

      const mockSubscription = {
        id: 'subscription-123',
        workspaceId: 'workspace-123',
      };

      const mockServiceStatus = {
        id: 'status-123',
      };

      mockPrismaService.billingSubscription.findFirst.mockResolvedValue(
        mockSubscription,
      );
      mockPrismaService.billingInvoice.upsert.mockResolvedValue({});
      mockPrismaService.serviceStatus.findUnique.mockResolvedValue(
        mockServiceStatus,
      );
      mockPrismaService.billingAlert.create.mockResolvedValue({});
      mockPrismaService.serviceStatus.update.mockResolvedValue({});

      await service.handleStripeWebhook(mockEvent as any);

      expect(
        mockPrismaService.billingSubscription.findFirst,
      ).toHaveBeenCalled();
      expect(mockPrismaService.billingInvoice.upsert).toHaveBeenCalled();
      expect(mockPrismaService.billingAlert.create).toHaveBeenCalled();
      expect(mockPrismaService.serviceStatus.update).toHaveBeenCalled();
    });

    it('should handle subscription updated event', async () => {
      const mockEvent = {
        type: 'customer.subscription.updated',
        data: {
          object: {
            id: 'sub_test123',
            status: 'active',
            current_period_start: 1640995200,
            current_period_end: 1643673600,
            cancel_at_period_end: false,
            canceled_at: null,
            trial_start: null,
            trial_end: null,
          },
        },
      };

      const mockSubscription = {
        id: 'subscription-123',
        workspaceId: 'workspace-123',
      };

      mockPrismaService.billingSubscription.findFirst.mockResolvedValue(
        mockSubscription,
      );
      mockPrismaService.billingSubscription.update.mockResolvedValue({});
      mockPrismaService.serviceStatus.update.mockResolvedValue({});

      await service.handleStripeWebhook(mockEvent as any);

      expect(
        mockPrismaService.billingSubscription.findFirst,
      ).toHaveBeenCalled();
      expect(mockPrismaService.billingSubscription.update).toHaveBeenCalled();
      expect(mockPrismaService.serviceStatus.update).toHaveBeenCalled();
    });

    it('should handle subscription deleted event', async () => {
      const mockEvent = {
        type: 'customer.subscription.deleted',
        data: {
          object: {
            id: 'sub_test123',
          },
        },
      };

      const mockSubscription = {
        id: 'subscription-123',
        workspaceId: 'workspace-123',
      };

      const mockServiceStatus = {
        id: 'status-123',
      };

      mockPrismaService.billingSubscription.findFirst.mockResolvedValue(
        mockSubscription,
      );
      mockPrismaService.billingSubscription.update.mockResolvedValue({});
      mockPrismaService.serviceStatus.update.mockResolvedValue({});
      mockPrismaService.serviceStatus.findUnique.mockResolvedValue(
        mockServiceStatus,
      );
      mockPrismaService.billingAlert.create.mockResolvedValue({});

      await service.handleStripeWebhook(mockEvent as any);

      expect(
        mockPrismaService.billingSubscription.findFirst,
      ).toHaveBeenCalled();
      expect(mockPrismaService.billingSubscription.update).toHaveBeenCalled();
      expect(mockPrismaService.serviceStatus.update).toHaveBeenCalled();
      expect(mockPrismaService.billingAlert.create).toHaveBeenCalled();
    });

    it('should handle unknown event type', async () => {
      const mockEvent = {
        type: 'unknown.event',
        data: { object: {} },
      };

      await service.handleStripeWebhook(mockEvent as any);

      expect(
        mockPrismaService.billingSubscription.findFirst,
      ).not.toHaveBeenCalled();
    });
  });
});
