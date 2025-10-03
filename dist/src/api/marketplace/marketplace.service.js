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
var MarketplaceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketplaceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const billing_service_1 = require("../billing/billing.service");
let MarketplaceService = MarketplaceService_1 = class MarketplaceService {
    constructor(prisma, billingService) {
        this.prisma = prisma;
        this.billingService = billingService;
        this.logger = new common_1.Logger(MarketplaceService_1.name);
    }
    createMarketplaceProduct(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛒 Criando produto no marketplace...');
            try {
                const product = yield this.billingService.createMarketplaceProduct(data);
                this.logger.log(`✅ Produto criado com sucesso: ${product.id}`);
                return product;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar produto: ${error.message}`);
                throw error;
            }
        });
    }
    searchProducts(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🔍 Buscando produtos com filtros...');
            try {
                const where = {};
                if (filters.type)
                    where.type = filters.type;
                if (filters.category)
                    where.category = filters.category;
                if (filters.creatorId)
                    where.creatorId = filters.creatorId;
                if (filters.isPublished !== undefined)
                    where.isPublished = filters.isPublished;
                if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
                    where.price = {};
                    if (filters.minPrice !== undefined)
                        where.price.gte = filters.minPrice;
                    if (filters.maxPrice !== undefined)
                        where.price.lte = filters.maxPrice;
                }
                if (filters.tags && filters.tags.length > 0) {
                    where.tags = { hasSome: filters.tags };
                }
                if (filters.query) {
                    where.OR = [
                        { name: { contains: filters.query, mode: 'insensitive' } },
                        { description: { contains: filters.query, mode: 'insensitive' } },
                        { tags: { hasSome: [filters.query] } },
                    ];
                }
                const orderBy = {};
                if (filters.sortBy) {
                    if (filters.sortBy === 'popularity') {
                        orderBy.orders = { _count: filters.sortOrder || 'desc' };
                    }
                    else {
                        orderBy[filters.sortBy] = filters.sortOrder || 'desc';
                    }
                }
                else {
                    orderBy.createdAt = 'desc';
                }
                const pageNumber = filters.page || 1;
                const pageLimit = filters.limit || 20;
                const skip = (pageNumber - 1) * pageLimit;
                const [products, total] = yield Promise.all([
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
                let filteredProducts = products;
                if (filters.minRating !== undefined) {
                    filteredProducts = products.filter((product) => {
                        if (product.reviews.length === 0)
                            return false;
                        const avgRating = product.reviews.reduce((acc, r) => acc + r.rating, 0) /
                            product.reviews.length;
                        return avgRating >= filters.minRating;
                    });
                }
                const productsWithStats = filteredProducts.map((product) => (Object.assign(Object.assign({}, product), { totalOrders: product._count.orders, totalReviews: product._count.reviews, averageRating: product.reviews.length > 0
                        ? product.reviews.reduce((acc, review) => acc + review.rating, 0) /
                            product.reviews.length
                        : 0 })));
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao buscar produtos: ${error.message}`);
                throw error;
            }
        });
    }
    getMarketplaceStatistics(params) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📊 Obtendo estatísticas do marketplace...');
            try {
                const now = new Date();
                let startDate;
                if (params.startDate && params.endDate) {
                    startDate = params.startDate;
                }
                else {
                    switch (params.period) {
                        case 'day':
                            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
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
                            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    }
                }
                const where = {
                    createdAt: { gte: startDate },
                };
                if (params.creatorId) {
                    where.product = { creatorId: params.creatorId };
                }
                const [totalRevenue, totalOrders, totalProducts, topProducts, categoryStats,] = yield Promise.all([
                    this.prisma.marketplaceOrder.aggregate({
                        where: Object.assign(Object.assign({}, where), { status: 'COMPLETED' }),
                        _sum: { amount: true },
                    }),
                    this.prisma.marketplaceOrder.count({
                        where: Object.assign(Object.assign({}, where), { status: 'COMPLETED' }),
                    }),
                    this.prisma.marketplaceProduct.count({
                        where: params.creatorId ? { creatorId: params.creatorId } : {},
                    }),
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter estatísticas: ${error.message}`);
                throw error;
            }
        });
    }
    createReview(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`⭐ Criando avaliação para produto: ${data.productId}`);
            try {
                if (data.orderId) {
                    const order = yield this.prisma.marketplaceOrder.findFirst({
                        where: {
                            id: data.orderId,
                            productId: data.productId,
                            buyerId: data.reviewerId,
                            status: 'COMPLETED',
                        },
                    });
                    if (!order) {
                        throw new Error('Pedido não encontrado ou não autorizado para avaliação');
                    }
                }
                const review = yield this.prisma.marketplaceReview.create({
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
                yield this.updateProductRating(data.productId);
                this.logger.log(`✅ Avaliação criada com sucesso: ${review.id}`);
                return review;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar avaliação: ${error.message}`);
                throw error;
            }
        });
    }
    processMarketplaceOrder(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🛒 Processando compra para produto: ${data.productId}`);
            try {
                const product = yield this.prisma.marketplaceProduct.findUnique({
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
                const order = yield this.prisma.marketplaceOrder.create({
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
                if (product.price === 0) {
                    yield this.prisma.marketplaceOrder.update({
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
                if (data.paymentMethodId) {
                    try {
                        const paymentResult = {
                            success: true,
                            paymentIntentId: 'pi_test_' + Date.now(),
                        };
                        if (paymentResult.success) {
                            yield this.prisma.marketplaceOrder.update({
                                where: { id: order.id },
                                data: {
                                    status: 'COMPLETED',
                                    paymentStatus: 'SUCCEEDED',
                                    stripePaymentIntentId: paymentResult.paymentIntentId,
                                },
                            });
                            yield this.prisma.marketplaceTransaction.create({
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
                    }
                    catch (paymentError) {
                        this.logger.error('❌ Erro no pagamento:', paymentError);
                        yield this.prisma.marketplaceOrder.update({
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
            }
            catch (error) {
                this.logger.error('❌ Erro ao processar compra:', error);
                throw error;
            }
        });
    }
    getOrders(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📋 Obtendo pedidos com filtros...');
            try {
                const where = {};
                if (filters.buyerId)
                    where.buyerId = filters.buyerId;
                if (filters.creatorId) {
                    where.product = { creatorId: filters.creatorId };
                }
                if (filters.status)
                    where.status = filters.status;
                if (filters.productId)
                    where.productId = filters.productId;
                if (filters.startDate || filters.endDate) {
                    where.createdAt = {};
                    if (filters.startDate)
                        where.createdAt.gte = filters.startDate;
                    if (filters.endDate)
                        where.createdAt.lte = filters.endDate;
                }
                const pageNumber = filters.page || 1;
                const pageLimit = filters.limit || 20;
                const skip = (pageNumber - 1) * pageLimit;
                const [orders, total] = yield Promise.all([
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter pedidos: ${error.message}`);
                throw error;
            }
        });
    }
    getCreatorPayouts(params) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`💰 Obtendo pagamentos do criador: ${params.creatorId}`);
            try {
                const where = { creatorId: params.creatorId };
                if (params.status)
                    where.status = params.status;
                if (params.startDate || params.endDate) {
                    where.createdAt = {};
                    if (params.startDate)
                        where.createdAt.gte = params.startDate;
                    if (params.endDate)
                        where.createdAt.lte = params.endDate;
                }
                const payouts = yield this.prisma.creatorPayout.findMany({
                    where,
                    orderBy: { createdAt: 'desc' },
                });
                const totalAmount = payouts.reduce((acc, payout) => acc + payout.amount, 0);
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter pagamentos: ${error.message}`);
                throw error;
            }
        });
    }
    updateProductRating(productId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const reviews = yield this.prisma.marketplaceReview.findMany({
                    where: { productId },
                    select: { rating: true },
                });
                if (reviews.length > 0) {
                    const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) /
                        reviews.length;
                    yield this.prisma.marketplaceProduct.update({
                        where: { id: productId },
                        data: { rating: averageRating },
                    });
                }
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar rating do produto: ${error.message}`);
            }
        });
    }
};
exports.MarketplaceService = MarketplaceService;
exports.MarketplaceService = MarketplaceService = MarketplaceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        billing_service_1.BillingService])
], MarketplaceService);
//# sourceMappingURL=marketplace.service.js.map