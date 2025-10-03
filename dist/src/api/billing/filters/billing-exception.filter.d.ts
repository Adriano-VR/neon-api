import { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
export declare class BillingExceptionFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
    private handleError;
    private isStripeError;
    private isValidationError;
    private isBusinessError;
    private handleStripeError;
    private handleValidationError;
    private handleBusinessError;
    private handleHttpError;
    private handleUnknownError;
    private logBillingError;
}
