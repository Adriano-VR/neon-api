import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Exceções personalizadas para o domínio de billing
 */

export class BillingException extends HttpException {
  constructor(message: string, status: HttpStatus = HttpStatus.BAD_REQUEST) {
    super(message, status);
  }
}

export class WorkspaceNotFoundError extends BillingException {
  constructor(workspaceId: string) {
    super(`Workspace ${workspaceId} não encontrado`, HttpStatus.NOT_FOUND);
  }
}

export class SubscriptionNotFoundError extends BillingException {
  constructor(subscriptionId: string) {
    super(`Assinatura ${subscriptionId} não encontrada`, HttpStatus.NOT_FOUND);
  }
}

export class PlanNotFoundError extends BillingException {
  constructor(planId: string) {
    super(`Plano ${planId} não encontrado`, HttpStatus.NOT_FOUND);
  }
}

export class SubscriptionAlreadyExistsError extends BillingException {
  constructor(workspaceId: string) {
    super(
      `Workspace ${workspaceId} já possui uma assinatura ativa`,
      HttpStatus.CONFLICT,
    );
  }
}

export class InsufficientFundsError extends BillingException {
  constructor() {
    super(
      'Saldo insuficiente para completar a operação',
      HttpStatus.PAYMENT_REQUIRED,
    );
  }
}

export class PaymentMethodRequiredError extends BillingException {
  constructor() {
    super('Método de pagamento necessário', HttpStatus.PAYMENT_REQUIRED);
  }
}

export class StripeNotConfiguredError extends BillingException {
  constructor() {
    super(
      'Stripe não está configurado. Verifique as variáveis de ambiente.',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}

export class InvalidWebhookSignatureError extends BillingException {
  constructor() {
    super('Assinatura do webhook inválida', HttpStatus.UNAUTHORIZED);
  }
}

export class WebhookSecretNotConfiguredError extends BillingException {
  constructor() {
    super(
      'STRIPE_WEBHOOK_SECRET não configurada',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}

export class SubscriptionCancellationError extends BillingException {
  constructor(reason: string) {
    super(
      `Não foi possível cancelar a assinatura: ${reason}`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class AddonNotFoundError extends BillingException {
  constructor(addonId: string) {
    super(`Addon ${addonId} não encontrado`, HttpStatus.NOT_FOUND);
  }
}

export class AlertNotFoundError extends BillingException {
  constructor(alertId: string) {
    super(`Alerta ${alertId} não encontrado`, HttpStatus.NOT_FOUND);
  }
}

export class InvoiceNotFoundError extends BillingException {
  constructor(invoiceId: string) {
    super(`Invoice ${invoiceId} não encontrada`, HttpStatus.NOT_FOUND);
  }
}
