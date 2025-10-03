declare function syncStripeProducts(): Promise<{
    productName: string;
    stripeProductId: string;
    prices: Array<{
        nickname: string;
        stripePriceId: string;
        unitAmount: number;
    }>;
}[]>;
export { syncStripeProducts };
