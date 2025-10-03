import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeClient {
  private stripe: Stripe;

  constructor() {
    if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
      throw new Error(
        'STRIPE_SECRET_KEY e STRIPE_WEBHOOK_SECRET são obrigatórios',
      );
    }

    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-07-30.basil',
      appInfo: {
        name: 'Supersquad Backend',
        version: '1.0.0',
      },
      typescript: true,
    });
  }

  getClient(): Stripe {
    return this.stripe;
  }
}
