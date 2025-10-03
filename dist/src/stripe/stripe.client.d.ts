import Stripe from 'stripe';
export declare class StripeClient {
    private stripe;
    constructor();
    getClient(): Stripe;
}
