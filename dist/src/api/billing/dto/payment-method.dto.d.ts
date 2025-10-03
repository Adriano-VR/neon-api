export declare class CreatePaymentMethodDto {
    stripeCustomerId: string;
    type: string;
    cardBrand?: string;
    cardLast4?: string;
    cardExpMonth?: number;
    cardExpYear?: number;
    isDefault?: boolean;
    metadata?: Record<string, any>;
}
export declare class UpdatePaymentMethodDto {
    isDefault?: boolean;
    metadata?: Record<string, any>;
}
export declare class PaymentMethodParamsDto {
    paymentMethodId: string;
}
export declare class CustomerPaymentMethodsQueryDto {
    customerId: string;
}
