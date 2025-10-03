import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MarketplaceService } from './marketplace.service';

@Controller('marketplace')
export class MarketplaceController {
  private readonly logger = new Logger(MarketplaceController.name);

  constructor(
    private marketplaceService: MarketplaceService,
    private prisma: PrismaService,
  ) {}

  // 🛒 CRIAR PRODUTO NO MARKETPLACE
  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  async createMarketplaceProduct(
    @Body()
    data: {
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
    },
  ) {
    this.logger.log('🛒 Criando produto no marketplace...');

    try {
      const product =
        await this.marketplaceService.createMarketplaceProduct(data);

      return {
        success: true,
        data: product,
        message: 'Produto criado no marketplace com sucesso! 🛒',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao criar produto: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🛒 LISTAR PRODUTOS DO MARKETPLACE
  @Get('products')
  async getMarketplaceProducts(
    @Query('type') type?: string,
    @Query('creatorId') creatorId?: string,
    @Query('isPublished') isPublished?: boolean,
    @Query('category') category?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('sortBy') sortBy?: 'price' | 'rating' | 'createdAt' | 'popularity',
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    this.logger.log('🛒 Listando produtos do marketplace...');

    try {
      const where: any = {};

      if (type) where.type = type;
      if (creatorId) where.creatorId = creatorId;
      if (isPublished !== undefined) where.isPublished = isPublished;
      if (category) where.category = category;
      if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined) where.price.gte = minPrice;
        if (maxPrice !== undefined) where.price.lte = maxPrice;
      }

      const orderBy: any = {};
      if (sortBy) {
        orderBy[sortBy] = sortOrder || 'desc';
      } else {
        orderBy.createdAt = 'desc';
      }

      const pageNumber = page || 1;
      const pageLimit = limit || 20;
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
              select: {
                id: true,
                rating: true,
                comment: true,
                createdAt: true,
                reviewer: {
                  select: {
                    name: true,
                    username: true,
                  },
                },
              },
            },
            _count: {
              select: {
                orders: true,
                reviews: true,
              },
            },
          },
          orderBy,
          skip,
          take: pageLimit,
        }),
        this.prisma.marketplaceProduct.count({ where }),
      ]);

      // Calcular estatísticas dos produtos
      const productsWithStats = products.map((product) => ({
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
        success: true,
        data: {
          products: productsWithStats,
          pagination: {
            page: pageNumber,
            limit: pageLimit,
            total,
            totalPages: Math.ceil(total / pageLimit),
          },
        },
        message: `${products.length} produtos encontrados! 🛒`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao listar produtos: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🔍 OBTER PRODUTO ESPECÍFICO
  @Get('products/:productId')
  async getMarketplaceProduct(@Param('productId') productId: string) {
    this.logger.log(`🔍 Obtendo produto: ${productId}`);

    try {
      const product = await this.prisma.marketplaceProduct.findUnique({
        where: { id: productId },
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
          orders: {
            select: {
              id: true,
              status: true,
              createdAt: true,
              buyer: {
                select: {
                  name: true,
                  username: true,
                },
              },
            },
          },
          reviews: {
            select: {
              id: true,
              rating: true,
              comment: true,
              createdAt: true,
              reviewer: {
                select: {
                  name: true,
                  username: true,
                  profilePicture: true,
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
          _count: {
            select: {
              orders: true,
              reviews: true,
            },
          },
        },
      });

      if (!product) {
        return {
          success: false,
          error: 'Produto não encontrado',
        };
      }

      // Calcular estatísticas
      const averageRating = product.rating || 0;

      const productWithStats = {
        ...product,
        totalOrders: product._count?.orders || 0,
        totalReviews: product._count?.reviews || 0,
        averageRating,
        ratingDistribution: this.calculateRatingDistribution(
          product.reviews || [],
        ),
      };

      return {
        success: true,
        data: productWithStats,
        message: 'Produto obtido com sucesso! 🔍',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter produto: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // ✏️ ATUALIZAR PRODUTO
  @Put('products/:productId')
  async updateMarketplaceProduct(
    @Param('productId') productId: string,
    @Body()
    data: {
      name?: string;
      description?: string;
      price?: number;
      currency?: string;
      isPublished?: boolean;
      category?: string;
      tags?: string[];
      features?: string[];
      requirements?: string[];
      trialDays?: number;
      commissionRate?: number;
    },
  ) {
    this.logger.log(`✏️ Atualizando produto: ${productId}`);

    try {
      const product = await this.prisma.marketplaceProduct.update({
        where: { id: productId },
        data,
        include: {
          creator: {
            select: {
              id: true,
              name: true,
              username: true,
            },
          },
        },
      });

      return {
        success: true,
        data: product,
        message: 'Produto atualizado com sucesso! ✏️',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao atualizar produto: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🗑️ REMOVER PRODUTO
  @Delete('products/:productId')
  async deleteMarketplaceProduct(@Param('productId') productId: string) {
    this.logger.log(`🗑️ Removendo produto: ${productId}`);

    try {
      await this.prisma.marketplaceProduct.delete({
        where: { id: productId },
      });

      return {
        success: true,
        message: 'Produto removido com sucesso! 🗑️',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao remover produto: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🛒 PROCESSAR COMPRA NO MARKETPLACE
  @Post('orders')
  async processMarketplaceOrder(
    @Body()
    data: {
      productId: string;
      buyerId: string;
      buyerWorkspaceId: string;
      paymentMethodId?: string;
      quantity?: number;
      customFields?: Record<string, any>;
    },
  ) {
    this.logger.log('🛒 Processando compra no marketplace...');

    try {
      const result =
        await this.marketplaceService.processMarketplaceOrder(data);

      return {
        success: true,
        data: result,
        message: 'Compra processada com sucesso! 🛒',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao processar compra: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 📋 LISTAR PEDIDOS
  @Get('orders')
  async getMarketplaceOrders(
    @Query('buyerId') buyerId?: string,
    @Query('creatorId') creatorId?: string,
    @Query('status') status?: string,
    @Query('productId') productId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    this.logger.log('📋 Listando pedidos do marketplace...');

    try {
      const where: any = {};

      if (buyerId) where.buyerId = buyerId;
      if (creatorId) {
        where.product = { creatorId };
      }
      if (status) where.status = status;
      if (productId) where.productId = productId;

      const pageNumber = page || 1;
      const pageLimit = limit || 20;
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
        success: true,
        data: {
          orders,
          pagination: {
            page: pageNumber,
            limit: pageLimit,
            total,
            totalPages: Math.ceil(total / pageLimit),
          },
        },
        message: `${orders.length} pedidos encontrados! 📋`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao listar pedidos: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 📋 OBTER PEDIDO ESPECÍFICO
  @Get('orders/:orderId')
  async getMarketplaceOrder(@Param('orderId') orderId: string) {
    this.logger.log(`📋 Obtendo pedido: ${orderId}`);

    try {
      const order = await this.prisma.marketplaceOrder.findUnique({
        where: { id: orderId },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              description: true,
              type: true,
              price: true,
              currency: true,
              creator: {
                select: {
                  id: true,
                  name: true,
                  username: true,
                  email: true,
                },
              },
            },
          },
          buyer: {
            select: {
              id: true,
              name: true,
              username: true,
              email: true,
            },
          },
        },
      });

      if (!order) {
        return {
          success: false,
          error: 'Pedido não encontrado',
        };
      }

      return {
        success: true,
        data: order,
        message: 'Pedido obtido com sucesso! 📋',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter pedido: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // ⭐ CRIAR AVALIAÇÃO
  @Post('products/:productId/reviews')
  async createReview(
    @Param('productId') productId: string,
    @Body()
    data: {
      reviewerId: string;
      rating: number;
      comment?: string;
      orderId?: string;
    },
  ) {
    this.logger.log(`⭐ Criando avaliação para produto: ${productId}`);

    try {
      // Verificar se o usuário comprou o produto
      if (data.orderId) {
        const order = await this.prisma.marketplaceOrder.findFirst({
          where: {
            id: data.orderId,
            productId,
            buyerId: data.reviewerId,
            status: 'COMPLETED',
          },
        });

        if (!order) {
          return {
            success: false,
            error: 'Pedido não encontrado ou não autorizado para avaliação',
          };
        }
      }

      const review = await this.prisma.marketplaceReview.create({
        data: {
          productId,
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
      await this.updateProductRating(productId);

      return {
        success: true,
        data: review,
        message: 'Avaliação criada com sucesso! ⭐',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao criar avaliação: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 💰 OBTER PAGAMENTOS DO CRIADOR
  @Get('creators/:creatorId/payouts')
  async getCreatorPayouts(
    @Param('creatorId') creatorId: string,
    @Query('status') status?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    this.logger.log(`💰 Obtendo pagamentos do criador: ${creatorId}`);

    try {
      const where: any = { creatorId };

      if (status) where.status = status;
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = new Date(startDate);
        if (endDate) where.createdAt.lte = new Date(endDate);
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
        success: true,
        data: {
          payouts,
          statistics: {
            totalAmount,
            pendingAmount,
            totalPayouts: payouts.length,
            pendingPayouts: payouts.filter((p) => p.status === 'PENDING')
              .length,
          },
        },
        message: `${payouts.length} pagamentos encontrados! 💰`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter pagamentos: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 📊 OBTER ESTATÍSTICAS DO MARKETPLACE
  @Get('statistics')
  async getMarketplaceStatistics(
    @Query('creatorId') creatorId?: string,
    @Query('period') period?: 'day' | 'week' | 'month' | 'year',
  ) {
    this.logger.log('📊 Obtendo estatísticas do marketplace...');

    try {
      const now = new Date();
      let startDate: Date;

      switch (period) {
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

      const where: any = {
        createdAt: { gte: startDate },
      };

      if (creatorId) {
        where.product = { creatorId };
      }

      const [totalRevenue, totalOrders, totalProducts, topProducts] =
        await Promise.all([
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
            where: creatorId ? { creatorId } : {},
          }),
          // Produtos mais vendidos
          this.prisma.marketplaceProduct.findMany({
            where: creatorId ? { creatorId } : {},
            include: {
              _count: {
                select: { orders: true },
              },
            },
            orderBy: {
              orders: { _count: 'desc' },
            },
            take: 5,
          }),
        ]);

      return {
        success: true,
        data: {
          period: {
            startDate: startDate.toISOString(),
            endDate: now.toISOString(),
          },
          revenue: {
            total: totalRevenue._sum.amount || 0,
            currency: 'USD', // TODO: Suportar múltiplas moedas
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
        },
        message: 'Estatísticas obtidas com sucesso! 📊',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao obter estatísticas: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 🔍 BUSCAR PRODUTOS
  @Get('search')
  async searchMarketplaceProducts(
    @Query('q') query: string,
    @Query('type') type?: string,
    @Query('category') category?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('rating') minRating?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    this.logger.log(`🔍 Buscando produtos: ${query}`);

    try {
      const where: any = {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { tags: { hasSome: [query] } },
        ],
        isPublished: true,
      };

      if (type) where.type = type;
      if (category) where.category = category;
      if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined) where.price.gte = minPrice;
        if (maxPrice !== undefined) where.price.lte = maxPrice;
      }

      const pageNumber = page || 1;
      const pageLimit = limit || 20;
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
          orderBy: [{ createdAt: 'desc' }],
          skip,
          take: pageLimit,
        }),
        this.prisma.marketplaceProduct.count({ where }),
      ]);

      // Filtrar por rating se especificado
      let filteredProducts = products;
      if (minRating !== undefined) {
        filteredProducts = products.filter((product) => {
          if (product.reviews.length === 0) return false;
          const avgRating =
            product.reviews.reduce((acc, r) => acc + r.rating, 0) /
            product.reviews.length;
          return avgRating >= minRating;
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
        success: true,
        data: {
          products: productsWithStats,
          pagination: {
            page: pageNumber,
            limit: pageLimit,
            total: filteredProducts.length,
            totalPages: Math.ceil(filteredProducts.length / pageLimit),
          },
          searchQuery: query,
        },
        message: `${filteredProducts.length} produtos encontrados para "${query}"! 🔍`,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao buscar produtos: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Métodos auxiliares privados
  private calculateRatingDistribution(reviews: any[]): Record<number, number> {
    const distribution: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    reviews.forEach((review) => {
      if (review.rating >= 1 && review.rating <= 5) {
        distribution[review.rating]++;
      }
    });

    return distribution;
  }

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
