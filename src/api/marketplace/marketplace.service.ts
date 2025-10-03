import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BillingService } from '../billing/billing.service';

@Injectable()
export class MarketplaceService {
  private readonly logger = new Logger(MarketplaceService.name);

  constructor(
    private prisma: PrismaService,
    private billingService: BillingService,
  ) {}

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
    category?: string;
    tags?: string[];
    features?: string[];
    requirements?: string[];
  }) {
    this.logger.log('🛒 Criando produto no marketplace...');

    try {
      // Usar o BillingService para criar o produto
      const product = await this.billingService.createMarketplaceProduct(data);

      this.logger.log(`✅ Produto criado com sucesso: ${product.id}`);
      return product;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar produto: ${error.message}`);
      throw error;
    }
  }

  // 🔍 BUSCAR PRODUTOS COM FILTROS AVANÇADOS
  async searchProducts(filters: {
    query?: string;
    type?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    creatorId?: string;
    isPublished?: boolean;
    tags?: string[];
    sortBy?: 'price' | 'rating' | 'createdAt' | 'popularity';
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }) {
    this.logger.log('🔍 Buscando produtos com filtros...');

    try {
      const where: any = {};

      // Filtros básicos
      if (filters.type) where.type = filters.type;
      if (filters.category) where.category = filters.category;
      if (filters.creatorId) where.creatorId = filters.creatorId;
      if (filters.isPublished !== undefined)
        where.isPublished = filters.isPublished;

      // Filtros de preço
      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        where.price = {};
        if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
        if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
      }

      // Filtros de tags
      if (filters.tags && filters.tags.length > 0) {
        where.tags = { hasSome: filters.tags };
      }

      // Busca por texto
      if (filters.query) {
        where.OR = [
          { name: { contains: filters.query, mode: 'insensitive' } },
          { description: { contains: filters.query, mode: 'insensitive' } },
          { tags: { hasSome: [filters.query] } },
        ];
      }

      // Ordenação
      const orderBy: any = {};
      if (filters.sortBy) {
        if (filters.sortBy === 'popularity') {
          orderBy.orders = { _count: filters.sortOrder || 'desc' };
        } else {
          orderBy[filters.sortBy] = filters.sortOrder || 'desc';
        }
      } else {
        orderBy.createdAt = 'desc';
      }

      // Paginação
      const pageNumber = filters.page || 1;
      const pageLimit = filters.limit || 20;
      const skip = (pageNumber - 1) * pageLimit;

      const [products, total] = await Promise.all([
        this.prisma.marketplaceProduct.findMany({
          where,
          include: {
            creator: {
              select: {
                id: true,
                name: true,
                username: true,
                profilePicture: true,
                rating: true,
              },
            },
            reviews: {
              select: { rating: true },
            },
            _count: {
              select: { orders: true, reviews: true },
            },
          },
          orderBy,
          skip,
          take: pageLimit,
        }),
        this.prisma.marketplaceProduct.count({ where }),
      ]);

      // Calcular estatísticas e filtrar por rating
      let filteredProducts = products;
      if (filters.minRating !== undefined) {
        filteredProducts = products.filter((product) => {
          if (product.reviews.length === 0) return false;
          const avgRating =
            product.reviews.reduce((acc, r) => acc + r.rating, 0) /
            product.reviews.length;
          return avgRating >= filters.minRating!;
        });
      }

      const productsWithStats = filteredProducts.map((product) => ({
        ...product,
        totalOrders: product._count.orders,
        totalReviews: product._count.reviews,
        averageRating:
          product.reviews.length > 0
            ? product.reviews.reduce((acc, review) => acc + review.rating, 0) /
              product.reviews.length
            : 0,
      }));

      return {
        products: productsWithStats,
        pagination: {
          page: pageNumber,
          limit: pageLimit,
          total: filteredProducts.length,
          totalPages: Math.ceil(filteredProducts.length / pageLimit),
        },
        filters: filters,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao buscar produtos: ${error.message}`);
      throw error;
    }
  }

  // 📊 OBTER ESTATÍSTICAS DO MARKETPLACE
  async getMarketplaceStatistics(params: {
    creatorId?: string;
    period?: 'day' | 'week' | 'month' | 'year';
    startDate?: Date;
    endDate?: Date;
  }) {
    this.logger.log('📊 Obtendo estatísticas do marketplace...');

    try {
      const now = new Date();
      let startDate: Date;

      if (params.startDate && params.endDate) {
        startDate = params.startDate;
      } else {
        switch (params.period) {
          case 'day':
            startDate = new Date(
              now.getFullYear(),
              now.getMonth(),
              now.getDate(),
            );
            break;
          case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
          case 'year':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
          default:
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 dias
        }
      }

      const where: any = {
        createdAt: { gte: startDate },
      };

      if (params.creatorId) {
        where.product = { creatorId: params.creatorId };
      }

      const [
        totalRevenue,
        totalOrders,
        totalProducts,
        topProducts,
        categoryStats,
      ] = await Promise.all([
        // Receita total
        this.prisma.marketplaceOrder.aggregate({
          where: { ...where, status: 'COMPLETED' },
          _sum: { amount: true },
        }),
        // Total de pedidos
        this.prisma.marketplaceOrder.count({
          where: { ...where, status: 'COMPLETED' },
        }),
        // Total de produtos
        this.prisma.marketplaceProduct.count({
          where: params.creatorId ? { creatorId: params.creatorId } : {},
        }),
        // Produtos mais vendidos
        this.prisma.marketplaceProduct.findMany({
          where: params.creatorId ? { creatorId: params.creatorId } : {},
          include: {
            _count: {
              select: { orders: true },
            },
          },
          orderBy: {
            orders: { _count: 'desc' },
          },
          take: 10,
        }),
        // Estatísticas por categoria
        this.prisma.marketplaceProduct.groupBy({
          by: ['category'],
          where: params.creatorId ? { creatorId: params.creatorId } : {},
          _count: { id: true },
          _sum: { price: true },
        }),
      ]);

      return {
        period: {
          startDate: startDate.toISOString(),
          endDate: now.toISOString(),
        },
        revenue: {
          total: totalRevenue._sum.amount || 0,
          currency: 'USD',
        },
        orders: {
          total: totalOrders,
          completed: totalOrders,
        },
        products: {
          total: totalProducts,
          topSelling: topProducts.map((p) => ({
            id: p.id,
            name: p.name,
            totalOrders: p._count.orders,
          })),
        },
        categories: categoryStats.map((cat) => ({
          name: cat.category,
          count: cat._count.id,
          totalValue: cat._sum.price || 0,
        })),
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter estatísticas: ${error.message}`);
      throw error;
    }
  }

  // ⭐ CRIAR AVALIAÇÃO
  async createReview(data: {
    productId: string;
    reviewerId: string;
    rating: number;
    comment?: string;
    orderId?: string;
  }) {
    this.logger.log(`⭐ Criando avaliação para produto: ${data.productId}`);

    try {
      // Verificar se o usuário comprou o produto
      if (data.orderId) {
        const order = await this.prisma.marketplaceOrder.findFirst({
          where: {
            id: data.orderId,
            productId: data.productId,
            buyerId: data.reviewerId,
            status: 'COMPLETED',
          },
        });

        if (!order) {
          throw new Error(
            'Pedido não encontrado ou não autorizado para avaliação',
          );
        }
      }

      const review = await this.prisma.marketplaceReview.create({
        data: {
          productId: data.productId,
          reviewerId: data.reviewerId,
          rating: data.rating,
          comment: data.comment,
        },
        include: {
          reviewer: {
            select: {
              id: true,
              name: true,
              username: true,
              profilePicture: true,
            },
          },
        },
      });

      // Atualizar rating médio do produto
      await this.updateProductRating(data.productId);

      this.logger.log(`✅ Avaliação criada com sucesso: ${review.id}`);
      return review;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar avaliação: ${error.message}`);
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
    this.logger.log(`🛒 Processando compra para produto: ${data.productId}`);

    try {
      // Buscar produto
      const product = await this.prisma.marketplaceProduct.findUnique({
        where: { id: data.productId },
        include: {
          creator: true,
          workspace: true,
        },
      });

      if (!product) {
        throw new Error('Produto não encontrado');
      }

      if (!product.isActive || !product.isPublished) {
        throw new Error('Produto não está disponível para compra');
      }

      // Criar pedido
      const order = await this.prisma.marketplaceOrder.create({
        data: {
          productId: data.productId,
          buyerId: data.buyerId,
          buyerWorkspaceId: data.buyerWorkspaceId,
          amount: product.price,
          currency: product.currency,
          status: 'PENDING',
          paymentStatus: 'PENDING',
        },
      });

      // Se for produto gratuito, completar automaticamente
      if (product.price === 0) {
        await this.prisma.marketplaceOrder.update({
          where: { id: order.id },
          data: {
            status: 'COMPLETED',
            paymentStatus: 'SUCCEEDED',
          },
        });

        return {
          orderId: order.id,
          status: 'COMPLETED',
          message: 'Produto gratuito adquirido com sucesso',
        };
      }

      // Para produtos pagos, integrar com Stripe
      if (data.paymentMethodId) {
        try {
          // TODO: Implementar processamento de pagamento real com Stripe
          const paymentResult = {
            success: true,
            paymentIntentId: 'pi_test_' + Date.now(),
          };

          if (paymentResult.success) {
            await this.prisma.marketplaceOrder.update({
              where: { id: order.id },
              data: {
                status: 'COMPLETED',
                paymentStatus: 'SUCCEEDED',
                stripePaymentIntentId: paymentResult.paymentIntentId,
              },
            });

            // Criar transação
            await this.prisma.marketplaceTransaction.create({
              data: {
                orderId: order.id,
                productId: product.id,
                type: 'SALE',
                amount: product.price,
                currency: product.currency,
                status: 'SUCCEEDED',
                description: `Compra do produto: ${product.name}`,
              },
            });

            return {
              orderId: order.id,
              status: 'COMPLETED',
              message: 'Compra realizada com sucesso',
            };
          }
        } catch (paymentError) {
          this.logger.error('❌ Erro no pagamento:', paymentError);
          await this.prisma.marketplaceOrder.update({
            where: { id: order.id },
            data: {
              status: 'CANCELLED',
              paymentStatus: 'FAILED',
            },
          });
          throw new Error('Falha no processamento do pagamento');
        }
      }

      return {
        orderId: order.id,
        status: 'PENDING',
        message: 'Pedido criado, aguardando pagamento',
      };
    } catch (error) {
      this.logger.error('❌ Erro ao processar compra:', error);
      throw error;
    }
  }

  // 📋 OBTER PEDIDOS COM FILTROS
  async getOrders(filters: {
    buyerId?: string;
    creatorId?: string;
    status?: string;
    productId?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    this.logger.log('📋 Obtendo pedidos com filtros...');

    try {
      const where: any = {};

      if (filters.buyerId) where.buyerId = filters.buyerId;
      if (filters.creatorId) {
        where.product = { creatorId: filters.creatorId };
      }
      if (filters.status) where.status = filters.status;
      if (filters.productId) where.productId = filters.productId;
      if (filters.startDate || filters.endDate) {
        where.createdAt = {};
        if (filters.startDate) where.createdAt.gte = filters.startDate;
        if (filters.endDate) where.createdAt.lte = filters.endDate;
      }

      const pageNumber = filters.page || 1;
      const pageLimit = filters.limit || 20;
      const skip = (pageNumber - 1) * pageLimit;

      const [orders, total] = await Promise.all([
        this.prisma.marketplaceOrder.findMany({
          where,
          include: {
            product: {
              select: {
                id: true,
                name: true,
                type: true,
                price: true,
                currency: true,
                creator: {
                  select: {
                    id: true,
                    name: true,
                    username: true,
                  },
                },
              },
            },
            buyer: {
              select: {
                id: true,
                name: true,
                username: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: pageLimit,
        }),
        this.prisma.marketplaceOrder.count({ where }),
      ]);

      return {
        orders,
        pagination: {
          page: pageNumber,
          limit: pageLimit,
          total,
          totalPages: Math.ceil(total / pageLimit),
        },
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter pedidos: ${error.message}`);
      throw error;
    }
  }

  // 💰 OBTER PAGAMENTOS DO CRIADOR
  async getCreatorPayouts(params: {
    creatorId: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    this.logger.log(`💰 Obtendo pagamentos do criador: ${params.creatorId}`);

    try {
      const where: any = { creatorId: params.creatorId };

      if (params.status) where.status = params.status;
      if (params.startDate || params.endDate) {
        where.createdAt = {};
        if (params.startDate) where.createdAt.gte = params.startDate;
        if (params.endDate) where.createdAt.lte = params.endDate;
      }

      const payouts = await this.prisma.creatorPayout.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      // Calcular estatísticas
      const totalAmount = payouts.reduce(
        (acc, payout) => acc + payout.amount,
        0,
      );
      const pendingAmount = payouts
        .filter((p) => p.status === 'PENDING')
        .reduce((acc, payout) => acc + payout.amount, 0);

      return {
        payouts,
        statistics: {
          totalAmount,
          pendingAmount,
          totalPayouts: payouts.length,
          pendingPayouts: payouts.filter((p) => p.status === 'PENDING').length,
        },
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter pagamentos: ${error.message}`);
      throw error;
    }
  }

  // Métodos auxiliares privados
  private async updateProductRating(productId: string): Promise<void> {
    try {
      const reviews = await this.prisma.marketplaceReview.findMany({
        where: { productId },
        select: { rating: true },
      });

      if (reviews.length > 0) {
        const averageRating =
          reviews.reduce((acc, review) => acc + review.rating, 0) /
          reviews.length;

        await this.prisma.marketplaceProduct.update({
          where: { id: productId },
          data: { rating: averageRating },
        });
      }
    } catch (error) {
      this.logger.error(
        `❌ Erro ao atualizar rating do produto: ${error.message}`,
      );
    }
  }
}
