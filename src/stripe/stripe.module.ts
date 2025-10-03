import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { StripeClient } from './stripe.client';
import { StripeController } from './stripe.controller';
import { StripeService } from './stripe.service';

@Module({
  imports: [PrismaModule],
  controllers: [StripeController],
  providers: [StripeService, StripeClient],
  exports: [StripeService, StripeClient],
})
export class StripeModule {}
