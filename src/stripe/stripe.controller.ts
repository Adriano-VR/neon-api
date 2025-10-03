import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import type {
  CreateStripeCustomerInput,
  CreateStripeInvoiceInput,
  CreateStripePaymentMethodInput,
  CreateStripeSubscriptionInput,
  UpdateStripeCustomerInput,
  UpdateStripeInvoiceInput,
  UpdateStripePaymentMethodInput,
  UpdateStripeSubscriptionInput,
} from './stripe.service';
import { StripeService } from './stripe.service';

@Controller('stripe')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  // ===== CUSTOMER ENDPOINTS =====
  @Get('customers')
  async getCustomers(@Query('userId') userId?: string) {
    return this.stripeService.getStripeCustomers(userId);
  }

  @Get('customers/:id')
  async getCustomer(@Param('id') id: string) {
    return this.stripeService.getStripeCustomer(id);
  }

  @Get('customers/stripe/:stripeId')
  async getCustomerByStripeId(@Param('stripeId') stripeId: string) {
    return this.stripeService.getStripeCustomerByStripeId(stripeId);
  }

  @Post('customers')
  async createCustomer(@Body() data: CreateStripeCustomerInput) {
    return this.stripeService.createStripeCustomer(data);
  }

  @Put('customers/:id')
  async updateCustomer(
    @Param('id') id: string,
    @Body() data: UpdateStripeCustomerInput,
  ) {
    return this.stripeService.updateStripeCustomer(id, data);
  }

  @Put('customers/stripe/:stripeId')
  async updateCustomerByStripeId(
    @Param('stripeId') stripeId: string,
    @Body() data: UpdateStripeCustomerInput,
  ) {
    return this.stripeService.updateStripeCustomerByStripeId(stripeId, data);
  }

  @Delete('customers/:id')
  async deleteCustomer(@Param('id') id: string) {
    return this.stripeService.deleteStripeCustomer(id);
  }

  // ===== SUBSCRIPTION ENDPOINTS =====
  @Get('subscriptions')
  async getSubscriptions(@Query('customerId') customerId?: string) {
    return this.stripeService.getStripeSubscriptions(customerId);
  }

  @Get('subscriptions/:id')
  async getSubscription(@Param('id') id: string) {
    return this.stripeService.getStripeSubscription(id);
  }

  @Get('subscriptions/stripe/:stripeId')
  async getSubscriptionByStripeId(@Param('stripeId') stripeId: string) {
    return this.stripeService.getStripeSubscriptionByStripeId(stripeId);
  }

  @Post('subscriptions')
  async createSubscription(@Body() data: CreateStripeSubscriptionInput) {
    return this.stripeService.createStripeSubscription(data);
  }

  @Put('subscriptions/:id')
  async updateSubscription(
    @Param('id') id: string,
    @Body() data: UpdateStripeSubscriptionInput,
  ) {
    return this.stripeService.updateStripeSubscription(id, data);
  }

  @Delete('subscriptions/:id')
  async deleteSubscription(@Param('id') id: string) {
    return this.stripeService.deleteStripeSubscription(id);
  }

  @Post('subscriptions/:id/cancel')
  async cancelSubscription(
    @Param('id') id: string,
    @Body() data: { cancelAtPeriodEnd?: boolean },
  ) {
    return this.stripeService.cancelSubscription(
      id,
      data.cancelAtPeriodEnd ?? true,
    );
  }

  // ===== INVOICE ENDPOINTS =====
  @Get('invoices')
  async getInvoices(
    @Query('customerId') customerId?: string,
    @Query('subscriptionId') subscriptionId?: string,
  ) {
    return this.stripeService.getStripeInvoices(customerId, subscriptionId);
  }

  @Get('invoices/:id')
  async getInvoice(@Param('id') id: string) {
    return this.stripeService.getStripeInvoice(id);
  }

  @Get('invoices/stripe/:stripeId')
  async getInvoiceByStripeId(@Param('stripeId') stripeId: string) {
    return this.stripeService.getStripeInvoiceByStripeId(stripeId);
  }

  @Post('invoices')
  async createInvoice(@Body() data: CreateStripeInvoiceInput) {
    return this.stripeService.createStripeInvoice(data);
  }

  @Put('invoices/:id')
  async updateInvoice(
    @Param('id') id: string,
    @Body() data: UpdateStripeInvoiceInput,
  ) {
    return this.stripeService.updateStripeInvoice(id, data);
  }

  @Delete('invoices/:id')
  async deleteInvoice(@Param('id') id: string) {
    return this.stripeService.deleteStripeInvoice(id);
  }

  // ===== PAYMENT METHOD ENDPOINTS =====
  @Get('payment-methods')
  async getPaymentMethods(@Query('customerId') customerId?: string) {
    return this.stripeService.getStripePaymentMethods(customerId);
  }

  @Get('payment-methods/:id')
  async getPaymentMethod(@Param('id') id: string) {
    return this.stripeService.getStripePaymentMethod(id);
  }

  @Get('payment-methods/stripe/:stripeId')
  async getPaymentMethodByStripeId(@Param('stripeId') stripeId: string) {
    return this.stripeService.getStripePaymentMethodByStripeId(stripeId);
  }

  @Post('payment-methods')
  async createPaymentMethod(@Body() data: CreateStripePaymentMethodInput) {
    return this.stripeService.createStripePaymentMethod(data);
  }

  @Put('payment-methods/:id')
  async updatePaymentMethod(
    @Param('id') id: string,
    @Body() data: UpdateStripePaymentMethodInput,
  ) {
    return this.stripeService.updateStripePaymentMethod(id, data);
  }

  @Delete('payment-methods/:id')
  async deletePaymentMethod(@Param('id') id: string) {
    return this.stripeService.deleteStripePaymentMethod(id);
  }
}
