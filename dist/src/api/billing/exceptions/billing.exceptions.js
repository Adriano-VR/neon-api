"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceNotFoundError = exports.AlertNotFoundError = exports.AddonNotFoundError = exports.SubscriptionCancellationError = exports.WebhookSecretNotConfiguredError = exports.InvalidWebhookSignatureError = exports.StripeNotConfiguredError = exports.PaymentMethodRequiredError = exports.InsufficientFundsError = exports.SubscriptionAlreadyExistsError = exports.PlanNotFoundError = exports.SubscriptionNotFoundError = exports.WorkspaceNotFoundError = exports.BillingException = void 0;
const common_1 = require("@nestjs/common");
class BillingException extends common_1.HttpException {
    constructor(message, status = common_1.HttpStatus.BAD_REQUEST) {
        super(message, status);
    }
}
exports.BillingException = BillingException;
class WorkspaceNotFoundError extends BillingException {
    constructor(workspaceId) {
        super(`Workspace ${workspaceId} não encontrado`, common_1.HttpStatus.NOT_FOUND);
    }
}
exports.WorkspaceNotFoundError = WorkspaceNotFoundError;
class SubscriptionNotFoundError extends BillingException {
    constructor(subscriptionId) {
        super(`Assinatura ${subscriptionId} não encontrada`, common_1.HttpStatus.NOT_FOUND);
    }
}
exports.SubscriptionNotFoundError = SubscriptionNotFoundError;
class PlanNotFoundError extends BillingException {
    constructor(planId) {
        super(`Plano ${planId} não encontrado`, common_1.HttpStatus.NOT_FOUND);
    }
}
exports.PlanNotFoundError = PlanNotFoundError;
class SubscriptionAlreadyExistsError extends BillingException {
    constructor(workspaceId) {
        super(`Workspace ${workspaceId} já possui uma assinatura ativa`, common_1.HttpStatus.CONFLICT);
    }
}
exports.SubscriptionAlreadyExistsError = SubscriptionAlreadyExistsError;
class InsufficientFundsError extends BillingException {
    constructor() {
        super('Saldo insuficiente para completar a operação', common_1.HttpStatus.PAYMENT_REQUIRED);
    }
}
exports.InsufficientFundsError = InsufficientFundsError;
class PaymentMethodRequiredError extends BillingException {
    constructor() {
        super('Método de pagamento necessário', common_1.HttpStatus.PAYMENT_REQUIRED);
    }
}
exports.PaymentMethodRequiredError = PaymentMethodRequiredError;
class StripeNotConfiguredError extends BillingException {
    constructor() {
        super('Stripe não está configurado. Verifique as variáveis de ambiente.', common_1.HttpStatus.SERVICE_UNAVAILABLE);
    }
}
exports.StripeNotConfiguredError = StripeNotConfiguredError;
class InvalidWebhookSignatureError extends BillingException {
    constructor() {
        super('Assinatura do webhook inválida', common_1.HttpStatus.UNAUTHORIZED);
    }
}
exports.InvalidWebhookSignatureError = InvalidWebhookSignatureError;
class WebhookSecretNotConfiguredError extends BillingException {
    constructor() {
        super('STRIPE_WEBHOOK_SECRET não configurada', common_1.HttpStatus.SERVICE_UNAVAILABLE);
    }
}
exports.WebhookSecretNotConfiguredError = WebhookSecretNotConfiguredError;
class SubscriptionCancellationError extends BillingException {
    constructor(reason) {
        super(`Não foi possível cancelar a assinatura: ${reason}`, common_1.HttpStatus.BAD_REQUEST);
    }
}
exports.SubscriptionCancellationError = SubscriptionCancellationError;
class AddonNotFoundError extends BillingException {
    constructor(addonId) {
        super(`Addon ${addonId} não encontrado`, common_1.HttpStatus.NOT_FOUND);
    }
}
exports.AddonNotFoundError = AddonNotFoundError;
class AlertNotFoundError extends BillingException {
    constructor(alertId) {
        super(`Alerta ${alertId} não encontrado`, common_1.HttpStatus.NOT_FOUND);
    }
}
exports.AlertNotFoundError = AlertNotFoundError;
class InvoiceNotFoundError extends BillingException {
    constructor(invoiceId) {
        super(`Invoice ${invoiceId} não encontrada`, common_1.HttpStatus.NOT_FOUND);
    }
}
exports.InvoiceNotFoundError = InvoiceNotFoundError;
//# sourceMappingURL=billing.exceptions.js.map