import { PrismaService } from '../../prisma/prisma.service';
import { BillingService } from '../billing/billing.service';
export declare class MarketplaceService {
    private prisma;
    private billingService;
    private readonly logger;
    constructor(prisma: PrismaService, billingService: BillingService);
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
        category?: string;
        tags?: string[];
        features?: string[];
        requirements?: string[];
    }): Promise<{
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
    }>;
    searchProducts(filters: {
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
    }): Promise<{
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
        filters: {
            query?: string;
            type?: string;
            category?: string;
            minPrice?: number;
            maxPrice?: number;
            minRating?: number;
            creatorId?: string;
            isPublished?: boolean;
            tags?: string[];
            sortBy?: "price" | "rating" | "createdAt" | "popularity";
            sortOrder?: "asc" | "desc";
            page?: number;
            limit?: number;
        };
    }>;
    getMarketplaceStatistics(params: {
        creatorId?: string;
        period?: 'day' | 'week' | 'month' | 'year';
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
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
        categories: {
            name: string | null;
            count: number;
            totalValue: number;
        }[];
    }>;
    createReview(data: {
        productId: string;
        reviewerId: string;
        rating: number;
        comment?: string;
        orderId?: string;
    }): Promise<{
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
    }>;
    processMarketplaceOrder(data: {
        productId: string;
        buyerId: string;
        buyerWorkspaceId: string;
        paymentMethodId?: string;
    }): Promise<{
        orderId: string;
        status: string;
        message: string;
    }>;
    getOrders(filters: {
        buyerId?: string;
        creatorId?: string;
        status?: string;
        productId?: string;
        startDate?: Date;
        endDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{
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
    }>;
    getCreatorPayouts(params: {
        creatorId: string;
        status?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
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
    }>;
    private updateProductRating;
}
