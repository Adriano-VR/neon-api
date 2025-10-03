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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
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
var MarketplaceController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketplaceController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const marketplace_service_1 = require("./marketplace.service");
let MarketplaceController = MarketplaceController_1 = class MarketplaceController {
    constructor(marketplaceService, prisma) {
        this.marketplaceService = marketplaceService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(MarketplaceController_1.name);
    }
    createMarketplaceProduct(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛒 Criando produto no marketplace...');
            try {
                const product = yield this.marketplaceService.createMarketplaceProduct(data);
                return {
                    success: true,
                    data: product,
                    message: 'Produto criado no marketplace com sucesso! 🛒',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar produto: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getMarketplaceProducts(type, creatorId, isPublished, category, minPrice, maxPrice, sortBy, sortOrder, page, limit) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛒 Listando produtos do marketplace...');
            try {
                const where = {};
                if (type)
                    where.type = type;
                if (creatorId)
                    where.creatorId = creatorId;
                if (isPublished !== undefined)
                    where.isPublished = isPublished;
                if (category)
                    where.category = category;
                if (minPrice !== undefined || maxPrice !== undefined) {
                    where.price = {};
                    if (minPrice !== undefined)
                        where.price.gte = minPrice;
                    if (maxPrice !== undefined)
                        where.price.lte = maxPrice;
                }
                const orderBy = {};
                if (sortBy) {
                    orderBy[sortBy] = sortOrder || 'desc';
                }
                else {
                    orderBy.createdAt = 'desc';
                }
                const pageNumber = page || 1;
                const pageLimit = limit || 20;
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
                const productsWithStats = products.map((product) => (Object.assign(Object.assign({}, product), { totalOrders: product._count.orders, totalReviews: product._count.reviews, averageRating: product.reviews.length > 0
                        ? product.reviews.reduce((acc, review) => acc + review.rating, 0) /
                            product.reviews.length
                        : 0 })));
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao listar produtos: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getMarketplaceProduct(productId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.logger.log(`🔍 Obtendo produto: ${productId}`);
            try {
                const product = yield this.prisma.marketplaceProduct.findUnique({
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
                const averageRating = product.rating || 0;
                const productWithStats = Object.assign(Object.assign({}, product), { totalOrders: ((_a = product._count) === null || _a === void 0 ? void 0 : _a.orders) || 0, totalReviews: ((_b = product._count) === null || _b === void 0 ? void 0 : _b.reviews) || 0, averageRating, ratingDistribution: this.calculateRatingDistribution(product.reviews || []) });
                return {
                    success: true,
                    data: productWithStats,
                    message: 'Produto obtido com sucesso! 🔍',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter produto: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    updateMarketplaceProduct(productId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`✏️ Atualizando produto: ${productId}`);
            try {
                const product = yield this.prisma.marketplaceProduct.update({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar produto: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    deleteMarketplaceProduct(productId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🗑️ Removendo produto: ${productId}`);
            try {
                yield this.prisma.marketplaceProduct.delete({
                    where: { id: productId },
                });
                return {
                    success: true,
                    message: 'Produto removido com sucesso! 🗑️',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao remover produto: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    processMarketplaceOrder(data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🛒 Processando compra no marketplace...');
            try {
                const result = yield this.marketplaceService.processMarketplaceOrder(data);
                return {
                    success: true,
                    data: result,
                    message: 'Compra processada com sucesso! 🛒',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao processar compra: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getMarketplaceOrders(buyerId, creatorId, status, productId, page, limit) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📋 Listando pedidos do marketplace...');
            try {
                const where = {};
                if (buyerId)
                    where.buyerId = buyerId;
                if (creatorId) {
                    where.product = { creatorId };
                }
                if (status)
                    where.status = status;
                if (productId)
                    where.productId = productId;
                const pageNumber = page || 1;
                const pageLimit = limit || 20;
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao listar pedidos: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getMarketplaceOrder(orderId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📋 Obtendo pedido: ${orderId}`);
            try {
                const order = yield this.prisma.marketplaceOrder.findUnique({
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter pedido: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    createReview(productId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`⭐ Criando avaliação para produto: ${productId}`);
            try {
                if (data.orderId) {
                    const order = yield this.prisma.marketplaceOrder.findFirst({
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
                const review = yield this.prisma.marketplaceReview.create({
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
                yield this.updateProductRating(productId);
                return {
                    success: true,
                    data: review,
                    message: 'Avaliação criada com sucesso! ⭐',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar avaliação: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getCreatorPayouts(creatorId, status, startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`💰 Obtendo pagamentos do criador: ${creatorId}`);
            try {
                const where = { creatorId };
                if (status)
                    where.status = status;
                if (startDate || endDate) {
                    where.createdAt = {};
                    if (startDate)
                        where.createdAt.gte = new Date(startDate);
                    if (endDate)
                        where.createdAt.lte = new Date(endDate);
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter pagamentos: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    getMarketplaceStatistics(creatorId, period) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('📊 Obtendo estatísticas do marketplace...');
            try {
                const now = new Date();
                let startDate;
                switch (period) {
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
                const where = {
                    createdAt: { gte: startDate },
                };
                if (creatorId) {
                    where.product = { creatorId };
                }
                const [totalRevenue, totalOrders, totalProducts, topProducts] = yield Promise.all([
                    this.prisma.marketplaceOrder.aggregate({
                        where: Object.assign(Object.assign({}, where), { status: 'COMPLETED' }),
                        _sum: { amount: true },
                    }),
                    this.prisma.marketplaceOrder.count({
                        where: Object.assign(Object.assign({}, where), { status: 'COMPLETED' }),
                    }),
                    this.prisma.marketplaceProduct.count({
                        where: creatorId ? { creatorId } : {},
                    }),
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
                    },
                    message: 'Estatísticas obtidas com sucesso! 📊',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter estatísticas: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    searchMarketplaceProducts(query, type, category, minPrice, maxPrice, minRating, page, limit) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔍 Buscando produtos: ${query}`);
            try {
                const where = {
                    OR: [
                        { name: { contains: query, mode: 'insensitive' } },
                        { description: { contains: query, mode: 'insensitive' } },
                        { tags: { hasSome: [query] } },
                    ],
                    isPublished: true,
                };
                if (type)
                    where.type = type;
                if (category)
                    where.category = category;
                if (minPrice !== undefined || maxPrice !== undefined) {
                    where.price = {};
                    if (minPrice !== undefined)
                        where.price.gte = minPrice;
                    if (maxPrice !== undefined)
                        where.price.lte = maxPrice;
                }
                const pageNumber = page || 1;
                const pageLimit = limit || 20;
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
                let filteredProducts = products;
                if (minRating !== undefined) {
                    filteredProducts = products.filter((product) => {
                        if (product.reviews.length === 0)
                            return false;
                        const avgRating = product.reviews.reduce((acc, r) => acc + r.rating, 0) /
                            product.reviews.length;
                        return avgRating >= minRating;
                    });
                }
                const productsWithStats = filteredProducts.map((product) => (Object.assign(Object.assign({}, product), { totalOrders: product._count.orders, totalReviews: product._count.reviews, averageRating: product.reviews.length > 0
                        ? product.reviews.reduce((acc, review) => acc + review.rating, 0) /
                            product.reviews.length
                        : 0 })));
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
            }
            catch (error) {
                this.logger.error(`❌ Erro ao buscar produtos: ${error.message}`);
                return {
                    success: false,
                    error: error.message,
                };
            }
        });
    }
    calculateRatingDistribution(reviews) {
        const distribution = {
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
exports.MarketplaceController = MarketplaceController;
__decorate([
    (0, common_1.Post)('products'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "createMarketplaceProduct", null);
__decorate([
    (0, common_1.Get)('products'),
    __param(0, (0, common_1.Query)('type')),
    __param(1, (0, common_1.Query)('creatorId')),
    __param(2, (0, common_1.Query)('isPublished')),
    __param(3, (0, common_1.Query)('category')),
    __param(4, (0, common_1.Query)('minPrice')),
    __param(5, (0, common_1.Query)('maxPrice')),
    __param(6, (0, common_1.Query)('sortBy')),
    __param(7, (0, common_1.Query)('sortOrder')),
    __param(8, (0, common_1.Query)('page')),
    __param(9, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Boolean, String, Number, Number, String, String, Number, Number]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getMarketplaceProducts", null);
__decorate([
    (0, common_1.Get)('products/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getMarketplaceProduct", null);
__decorate([
    (0, common_1.Put)('products/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "updateMarketplaceProduct", null);
__decorate([
    (0, common_1.Delete)('products/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "deleteMarketplaceProduct", null);
__decorate([
    (0, common_1.Post)('orders'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "processMarketplaceOrder", null);
__decorate([
    (0, common_1.Get)('orders'),
    __param(0, (0, common_1.Query)('buyerId')),
    __param(1, (0, common_1.Query)('creatorId')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('productId')),
    __param(4, (0, common_1.Query)('page')),
    __param(5, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, Number, Number]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getMarketplaceOrders", null);
__decorate([
    (0, common_1.Get)('orders/:orderId'),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getMarketplaceOrder", null);
__decorate([
    (0, common_1.Post)('products/:productId/reviews'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "createReview", null);
__decorate([
    (0, common_1.Get)('creators/:creatorId/payouts'),
    __param(0, (0, common_1.Param)('creatorId')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('startDate')),
    __param(3, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getCreatorPayouts", null);
__decorate([
    (0, common_1.Get)('statistics'),
    __param(0, (0, common_1.Query)('creatorId')),
    __param(1, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getMarketplaceStatistics", null);
__decorate([
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('category')),
    __param(3, (0, common_1.Query)('minPrice')),
    __param(4, (0, common_1.Query)('maxPrice')),
    __param(5, (0, common_1.Query)('rating')),
    __param(6, (0, common_1.Query)('page')),
    __param(7, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, Number, Number, Number, Number]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "searchMarketplaceProducts", null);
exports.MarketplaceController = MarketplaceController = MarketplaceController_1 = __decorate([
    (0, common_1.Controller)('marketplace'),
    __metadata("design:paramtypes", [marketplace_service_1.MarketplaceService,
        prisma_service_1.PrismaService])
], MarketplaceController);
//# sourceMappingURL=marketplace.controller.js.map