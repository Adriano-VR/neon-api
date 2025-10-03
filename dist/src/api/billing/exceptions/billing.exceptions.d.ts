import { HttpException, HttpStatus } from '@nestjs/common';
export declare class BillingException extends HttpException {
    constructor(message: string, status?: HttpStatus);
}
export declare class WorkspaceNotFoundError extends BillingException {
    constructor(workspaceId: string);
}
export declare class SubscriptionNotFoundError extends BillingException {
    constructor(subscriptionId: string);
}
export declare class PlanNotFoundError extends BillingException {
    constructor(planId: string);
}
export declare class SubscriptionAlreadyExistsError extends BillingException {
    constructor(workspaceId: string);
}
export declare class InsufficientFundsError extends BillingException {
    constructor();
}
export declare class PaymentMethodRequiredError extends BillingException {
    constructor();
}
export declare class StripeNotConfiguredError extends BillingException {
    constructor();
}
export declare class InvalidWebhookSignatureError extends BillingException {
    constructor();
}
export declare class WebhookSecretNotConfiguredError extends BillingException {
    constructor();
}
export declare class SubscriptionCancellationError extends BillingException {
    constructor(reason: string);
}
export declare class AddonNotFoundError extends BillingException {
    constructor(addonId: string);
}
export declare class AlertNotFoundError extends BillingException {
    constructor(alertId: string);
}
export declare class InvoiceNotFoundError extends BillingException {
    constructor(invoiceId: string);
}
