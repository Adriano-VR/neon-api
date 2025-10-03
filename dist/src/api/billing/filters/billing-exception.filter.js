"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var BillingExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let BillingExceptionFilter = BillingExceptionFilter_1 = class BillingExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(BillingExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const errorResponse = this.handleError(exception, request);
        this.logBillingError(exception, request, errorResponse);
        response.status(errorResponse.statusCode).json(errorResponse);
    }
    handleError(exception, request) {
        const timestamp = new Date().toISOString();
        const path = request.url;
        const method = request.method;
        if (this.isStripeError(exception)) {
            return this.handleStripeError(exception, {
                timestamp,
                path,
                method,
            });
        }
        if (this.isValidationError(exception)) {
            return this.handleValidationError(exception, {
                timestamp,
                path,
                method,
            });
        }
        if (this.isBusinessError(exception)) {
            return this.handleBusinessError(exception, {
                timestamp,
                path,
                method,
            });
        }
        if (exception instanceof common_1.HttpException) {
            return this.handleHttpError(exception, { timestamp, path, method });
        }
        return this.handleUnknownError(exception, { timestamp, path, method });
    }
    isStripeError(exception) {
        var _a;
        if (!(exception instanceof Error)) {
            return false;
        }
        const error = exception;
        return (exception.constructor.name.includes('Stripe') ||
            (error.type && typeof error.type === 'string') ||
            (error.code && typeof error.code === 'string') ||
            ((_a = error.message) === null || _a === void 0 ? void 0 : _a.includes('stripe')) ||
            error.request_id ||
            error.charge);
    }
    isValidationError(exception) {
        var _a;
        return (exception instanceof common_1.HttpException &&
            exception.getStatus() === common_1.HttpStatus.BAD_REQUEST &&
            Array.isArray((_a = exception.getResponse()) === null || _a === void 0 ? void 0 : _a.message));
    }
    isBusinessError(exception) {
        const businessErrorTypes = [
            'WorkspaceNotFoundError',
            'SubscriptionNotFoundError',
            'PlanNotFoundError',
            'InsufficientFundsError',
            'SubscriptionAlreadyExistsError',
            'PaymentMethodRequiredError',
        ];
        return (exception instanceof Error &&
            businessErrorTypes.includes(exception.constructor.name));
    }
    handleStripeError(error, context) {
        const stripeErrorMap = {
            card_declined: {
                status: common_1.HttpStatus.PAYMENT_REQUIRED,
                message: 'Cartão recusado. Verifique os dados ou use outro cartão.',
            },
            expired_card: {
                status: common_1.HttpStatus.PAYMENT_REQUIRED,
                message: 'Cartão expirado. Use um cartão válido.',
            },
            insufficient_funds: {
                status: common_1.HttpStatus.PAYMENT_REQUIRED,
                message: 'Saldo insuficiente. Verifique o limite do cartão.',
            },
            incorrect_cvc: {
                status: common_1.HttpStatus.BAD_REQUEST,
                message: 'Código de segurança (CVC) incorreto.',
            },
            processing_error: {
                status: common_1.HttpStatus.BAD_GATEWAY,
                message: 'Erro no processamento do pagamento. Tente novamente.',
            },
            rate_limit: {
                status: common_1.HttpStatus.TOO_MANY_REQUESTS,
                message: 'Muitas tentativas. Aguarde um momento e tente novamente.',
            },
        };
        const stripeCode = error.code || 'unknown';
        const errorInfo = stripeErrorMap[stripeCode] || {
            status: common_1.HttpStatus.BAD_GATEWAY,
            message: 'Erro no provedor de pagamento. Tente novamente mais tarde.',
        };
        return Object.assign(Object.assign({ success: false, statusCode: errorInfo.status }, context), { error: Object.assign({ type: 'stripe_error', code: stripeCode, message: errorInfo.message }, (process.env.NODE_ENV === 'development' && {
                originalMessage: error.message,
                stripeType: error.type,
            })) });
    }
    handleValidationError(error, context) {
        const response = error.getResponse();
        const validationErrors = Array.isArray(response.message)
            ? response.message
            : [response.message];
        return Object.assign(Object.assign({ success: false, statusCode: common_1.HttpStatus.BAD_REQUEST }, context), { error: {
                type: 'validation_error',
                message: 'Dados inválidos fornecidos.',
                details: validationErrors,
            } });
    }
    handleBusinessError(error, context) {
        const businessErrorMap = {
            WorkspaceNotFoundError: {
                status: common_1.HttpStatus.NOT_FOUND,
                message: 'Workspace não encontrado.',
            },
            SubscriptionNotFoundError: {
                status: common_1.HttpStatus.NOT_FOUND,
                message: 'Assinatura não encontrada.',
            },
            PlanNotFoundError: {
                status: common_1.HttpStatus.NOT_FOUND,
                message: 'Plano não encontrado.',
            },
            InsufficientFundsError: {
                status: common_1.HttpStatus.PAYMENT_REQUIRED,
                message: 'Saldo insuficiente para completar a operação.',
            },
            SubscriptionAlreadyExistsError: {
                status: common_1.HttpStatus.CONFLICT,
                message: 'Já existe uma assinatura ativa para este workspace.',
            },
            PaymentMethodRequiredError: {
                status: common_1.HttpStatus.PAYMENT_REQUIRED,
                message: 'Método de pagamento necessário.',
            },
        };
        const errorInfo = businessErrorMap[error.constructor.name] || {
            status: common_1.HttpStatus.UNPROCESSABLE_ENTITY,
            message: error.message || 'Erro de negócio não especificado.',
        };
        return Object.assign(Object.assign({ success: false, statusCode: errorInfo.status }, context), { error: {
                type: 'business_error',
                code: error.constructor.name,
                message: errorInfo.message,
            } });
    }
    handleHttpError(error, context) {
        const response = error.getResponse();
        const message = typeof response === 'string' ? response : response.message;
        return Object.assign(Object.assign({ success: false, statusCode: error.getStatus() }, context), { error: {
                type: 'http_error',
                message: message || 'Erro HTTP.',
            } });
    }
    handleUnknownError(error, context) {
        const message = error instanceof Error ? error.message : 'Erro interno do servidor.';
        return Object.assign(Object.assign({ success: false, statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR }, context), { error: Object.assign({ type: 'internal_error', message: 'Erro interno do servidor. Nossa equipe foi notificada.' }, (process.env.NODE_ENV === 'development' && {
                details: message,
                stack: error instanceof Error ? error.stack : undefined,
            })) });
    }
    logBillingError(exception, request, errorResponse) {
        var _a, _b, _c, _d, _e;
        const logData = {
            timestamp: errorResponse.timestamp,
            method: request.method,
            path: request.path,
            statusCode: errorResponse.statusCode,
            errorType: ((_a = errorResponse.error) === null || _a === void 0 ? void 0 : _a.type) || 'unknown',
            errorCode: (_b = errorResponse.error) === null || _b === void 0 ? void 0 : _b.code,
            userAgent: request.get('User-Agent'),
            ip: request.ip,
            workspaceId: ((_c = request.params) === null || _c === void 0 ? void 0 : _c.workspaceId) || ((_d = request.body) === null || _d === void 0 ? void 0 : _d.workspaceId),
            subscriptionId: (_e = request.params) === null || _e === void 0 ? void 0 : _e.subscriptionId,
        };
        if (errorResponse.statusCode >= 500) {
            this.logger.error('🚨 Erro crítico de billing', Object.assign(Object.assign({}, logData), { exception: exception instanceof Error ? exception.stack : exception }));
        }
        else if (errorResponse.statusCode >= 400) {
            this.logger.warn('⚠️ Erro de cliente em billing', logData);
        }
        else {
            this.logger.log('ℹ️ Evento de billing processado', logData);
        }
        if (this.isStripeError(exception)) {
            this.logger.error('💳 Erro específico do Stripe', Object.assign(Object.assign({}, logData), { stripeError: {
                    type: exception.type,
                    code: exception.code,
                    message: exception.message,
                } }));
        }
    }
};
exports.BillingExceptionFilter = BillingExceptionFilter;
exports.BillingExceptionFilter = BillingExceptionFilter = BillingExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], BillingExceptionFilter);
//# sourceMappingURL=billing-exception.filter.js.map