import { PrismaService } from '../../prisma/prisma.service';
import { MarketplaceService } from './marketplace.service';
export declare class MarketplaceController {
    private marketplaceService;
    private prisma;
    private readonly logger;
    constructor(marketplaceService: MarketplaceService, prisma: PrismaService);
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
        success: boolean;
        data: {
            id: string;
            name: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            type: import("@prisma/client").$Enums.ProductType;
            isActive: boolean;
            metadata: import("@prisma/client/runtime/library").JsonValue;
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
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getMarketplaceProducts(type?: string, creatorId?: string, isPublished?: boolean, category?: string, minPrice?: number, maxPrice?: number, sortBy?: 'price' | 'rating' | 'createdAt' | 'popularity', sortOrder?: 'asc' | 'desc', page?: number, limit?: number): Promise<{
        success: boolean;
        data: {
            products: {
                totalOrders: number;
                totalReviews: number;
                averageRating: number;
                _count: {
                    reviews: number;
                    orders: number;
                };
                reviews: {
                    id: string;
                    createdAt: Date;
                    rating: number;
                    comment: string | null;
                    reviewer: {
                        name: string;
                        username: string;
                    };
                }[];
                creator: {
                    id: string;
                    name: string;
                    rating: number;
                    profilePicture: string | null;
                    username: string;
                };
                id: string;
                name: string;
                workspaceId: string;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                type: import("@prisma/client").$Enums.ProductType;
                isActive: boolean;
                metadata: import("@prisma/client/runtime/library").JsonValue;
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
            }[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getMarketplaceProduct(productId: string): Promise<{
        success: boolean;
        data: {
            totalOrders: number;
            totalReviews: number;
            averageRating: number;
            ratingDistribution: Record<number, number>;
            _count: {
                reviews: number;
                orders: number;
            };
            reviews: {
                id: string;
                createdAt: Date;
                rating: number;
                comment: string | null;
                reviewer: {
                    name: string;
                    profilePicture: string | null;
                    username: string;
                };
            }[];
            orders: {
                id: string;
                createdAt: Date;
                status: import("@prisma/client").$Enums.OrderStatus;
                buyer: {
                    name: string;
                    username: string;
                };
            }[];
            creator: {
                id: string;
                name: string;
                rating: number;
                profilePicture: string | null;
                username: string;
            };
            id: string;
            name: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            type: import("@prisma/client").$Enums.ProductType;
            isActive: boolean;
            metadata: import("@prisma/client/runtime/library").JsonValue;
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
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    updateMarketplaceProduct(productId: string, data: {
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
    }): Promise<{
        success: boolean;
        data: {
            creator: {
                id: string;
                name: string;
                username: string;
            };
        } & {
            id: string;
            name: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            type: import("@prisma/client").$Enums.ProductType;
            isActive: boolean;
            metadata: import("@prisma/client/runtime/library").JsonValue;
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
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    deleteMarketplaceProduct(productId: string): Promise<{
        success: boolean;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message?: undefined;
    }>;
    processMarketplaceOrder(data: {
        productId: string;
        buyerId: string;
        buyerWorkspaceId: string;
        paymentMethodId?: string;
        quantity?: number;
        customFields?: Record<string, any>;
    }): Promise<{
        success: boolean;
        data: {
            orderId: string;
            status: string;
            message: string;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getMarketplaceOrders(buyerId?: string, creatorId?: string, status?: string, productId?: string, page?: number, limit?: number): Promise<{
        success: boolean;
        data: {
            orders: ({
                product: {
                    id: string;
                    name: string;
                    type: import("@prisma/client").$Enums.ProductType;
                    price: number;
                    currency: string;
                    creator: {
                        id: string;
                        name: string;
                        username: string;
                    };
                };
                buyer: {
                    id: string;
                    name: string;
                    username: string;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                metadata: import("@prisma/client/runtime/library").JsonValue;
                productId: string;
                currency: string;
                status: import("@prisma/client").$Enums.OrderStatus;
                amount: number;
                paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
                buyerId: string;
                buyerWorkspaceId: string;
                stripePaymentIntentId: string | null;
            })[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getMarketplaceOrder(orderId: string): Promise<{
        success: boolean;
        data: {
            product: {
                id: string;
                name: string;
                type: import("@prisma/client").$Enums.ProductType;
                price: number;
                currency: string;
                description: string | null;
                creator: {
                    id: string;
                    name: string;
                    email: string;
                    username: string;
                };
            };
            buyer: {
                id: string;
                name: string;
                email: string;
                username: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            productId: string;
            currency: string;
            status: import("@prisma/client").$Enums.OrderStatus;
            amount: number;
            paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
            buyerId: string;
            buyerWorkspaceId: string;
            stripePaymentIntentId: string | null;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    createReview(productId: string, data: {
        reviewerId: string;
        rating: number;
        comment?: string;
        orderId?: string;
    }): Promise<{
        success: boolean;
        data: {
            reviewer: {
                id: string;
                name: string;
                profilePicture: string | null;
                username: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            productId: string;
            rating: number;
            reviewerId: string;
            comment: string | null;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getCreatorPayouts(creatorId: string, status?: string, startDate?: string, endDate?: string): Promise<{
        success: boolean;
        data: {
            payouts: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                metadata: import("@prisma/client/runtime/library").JsonValue;
                currency: string;
                description: string | null;
                status: import("@prisma/client").$Enums.PayoutStatus;
                amount: number;
                creatorId: string;
                stripePayoutId: string | null;
                stripeAccountId: string | null;
                processedAt: Date | null;
            }[];
            statistics: {
                totalAmount: number;
                pendingAmount: number;
                totalPayouts: number;
                pendingPayouts: number;
            };
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    getMarketplaceStatistics(creatorId?: string, period?: 'day' | 'week' | 'month' | 'year'): Promise<{
        success: boolean;
        data: {
            period: {
                startDate: string;
                endDate: string;
            };
            revenue: {
                total: number;
                currency: string;
            };
            orders: {
                total: number;
                completed: number;
            };
            products: {
                total: number;
                topSelling: {
                    id: string;
                    name: string;
                    totalOrders: number;
                }[];
            };
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    searchMarketplaceProducts(query: string, type?: string, category?: string, minPrice?: number, maxPrice?: number, minRating?: number, page?: number, limit?: number): Promise<{
        success: boolean;
        data: {
            products: {
                totalOrders: number;
                totalReviews: number;
                averageRating: number;
                _count: {
                    reviews: number;
                    orders: number;
                };
                reviews: {
                    rating: number;
                }[];
                creator: {
                    id: string;
                    name: string;
                    rating: number;
                    username: string;
                };
                id: string;
                name: string;
                workspaceId: string;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                type: import("@prisma/client").$Enums.ProductType;
                isActive: boolean;
                metadata: import("@prisma/client/runtime/library").JsonValue;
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
            }[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
            searchQuery: string;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data?: undefined;
        message?: undefined;
    }>;
    private calculateRatingDistribution;
    private updateProductRating;
}
