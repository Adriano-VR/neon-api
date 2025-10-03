import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import Stripe from 'stripe';

/**
 * Interface para erros do Stripe com tipagem mais flexível
 */
interface StripeErrorLike {
  type?: string;
  code?: string;
  message: string;
  request_id?: string;
  charge?: string;
  payment_intent?: string;
  setup_intent?: string;
}

/**
 * Filtro específico para tratar erros relacionados ao Stripe e billing
 */
@Catch()
export class BillingExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(BillingExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    // Determinar tipo de erro e resposta apropriada
    const errorResponse = this.handleError(exception, request);

    // Log do erro com contexto específico de billing
    this.logBillingError(exception, request, errorResponse);

    // Enviar resposta
    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private handleError(exception: unknown, request: any) {
    const timestamp = new Date().toISOString();
    const path = request.url;
    const method = request.method;

    // Erro do Stripe
    if (this.isStripeError(exception)) {
      return this.handleStripeError(exception as StripeErrorLike, {
        timestamp,
        path,
        method,
      });
    }

    // Erro de validação (class-validator)
    if (this.isValidationError(exception)) {
      return this.handleValidationError(exception as HttpException, {
        timestamp,
        path,
        method,
      });
    }

    // Erro de negócio personalizado
    if (this.isBusinessError(exception)) {
      return this.handleBusinessError(exception as Error, {
        timestamp,
        path,
        method,
      });
    }

    // Erro HTTP genérico
    if (exception instanceof HttpException) {
      return this.handleHttpError(exception, { timestamp, path, method });
    }

    // Erro desconhecido
    return this.handleUnknownError(exception, { timestamp, path, method });
  }

  private isStripeError(exception: unknown): boolean {
    if (!(exception instanceof Error)) {
      return false;
    }

    const error = exception as any;

    return (
      // Verificar se é uma instância de erro do Stripe
      exception.constructor.name.includes('Stripe') ||
      // Verificar se tem propriedades típicas do Stripe
      (error.type && typeof error.type === 'string') ||
      (error.code && typeof error.code === 'string') ||
      // Verificar se a mensagem contém indicadores do Stripe
      error.message?.includes('stripe') ||
      // Verificar se tem request_id (típico do Stripe)
      error.request_id ||
      // Verificar se tem charge (típico do Stripe)
      error.charge
    );
  }

  private isValidationError(exception: unknown): boolean {
    return (
      exception instanceof HttpException &&
      exception.getStatus() === HttpStatus.BAD_REQUEST &&
      Array.isArray((exception.getResponse() as any)?.message)
    );
  }

  private isBusinessError(exception: unknown): boolean {
    const businessErrorTypes = [
      'WorkspaceNotFoundError',
      'SubscriptionNotFoundError',
      'PlanNotFoundError',
      'InsufficientFundsError',
      'SubscriptionAlreadyExistsError',
      'PaymentMethodRequiredError',
    ];

    return (
      exception instanceof Error &&
      businessErrorTypes.includes(exception.constructor.name)
    );
  }

  private handleStripeError(
    error: StripeErrorLike,
    context: { timestamp: string; path: string; method: string },
  ) {
    const stripeErrorMap: Record<string, { status: number; message: string }> =
      {
        card_declined: {
          status: HttpStatus.PAYMENT_REQUIRED,
          message: 'Cartão recusado. Verifique os dados ou use outro cartão.',
        },
        expired_card: {
          status: HttpStatus.PAYMENT_REQUIRED,
          message: 'Cartão expirado. Use um cartão válido.',
        },
        insufficient_funds: {
          status: HttpStatus.PAYMENT_REQUIRED,
          message: 'Saldo insuficiente. Verifique o limite do cartão.',
        },
        incorrect_cvc: {
          status: HttpStatus.BAD_REQUEST,
          message: 'Código de segurança (CVC) incorreto.',
        },
        processing_error: {
          status: HttpStatus.BAD_GATEWAY,
          message: 'Erro no processamento do pagamento. Tente novamente.',
        },
        rate_limit: {
          status: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Muitas tentativas. Aguarde um momento e tente novamente.',
        },
      };

    const stripeCode = error.code || 'unknown';
    const errorInfo = stripeErrorMap[stripeCode] || {
      status: HttpStatus.BAD_GATEWAY,
      message: 'Erro no provedor de pagamento. Tente novamente mais tarde.',
    };

    return {
      success: false,
      statusCode: errorInfo.status,
      ...context,
      error: {
        type: 'stripe_error',
        code: stripeCode,
        message: errorInfo.message,
        ...(process.env.NODE_ENV === 'development' && {
          originalMessage: error.message,
          stripeType: error.type,
        }),
      },
    };
  }

  private handleValidationError(
    error: HttpException,
    context: { timestamp: string; path: string; method: string },
  ) {
    const response = error.getResponse() as any;
    const validationErrors = Array.isArray(response.message)
      ? response.message
      : [response.message];

    return {
      success: false,
      statusCode: HttpStatus.BAD_REQUEST,
      ...context,
      error: {
        type: 'validation_error',
        message: 'Dados inválidos fornecidos.',
        details: validationErrors,
      },
    };
  }

  private handleBusinessError(
    error: Error,
    context: { timestamp: string; path: string; method: string },
  ) {
    const businessErrorMap: Record<
      string,
      { status: number; message: string }
    > = {
      WorkspaceNotFoundError: {
        status: HttpStatus.NOT_FOUND,
        message: 'Workspace não encontrado.',
      },
      SubscriptionNotFoundError: {
        status: HttpStatus.NOT_FOUND,
        message: 'Assinatura não encontrada.',
      },
      PlanNotFoundError: {
        status: HttpStatus.NOT_FOUND,
        message: 'Plano não encontrado.',
      },
      InsufficientFundsError: {
        status: HttpStatus.PAYMENT_REQUIRED,
        message: 'Saldo insuficiente para completar a operação.',
      },
      SubscriptionAlreadyExistsError: {
        status: HttpStatus.CONFLICT,
        message: 'Já existe uma assinatura ativa para este workspace.',
      },
      PaymentMethodRequiredError: {
        status: HttpStatus.PAYMENT_REQUIRED,
        message: 'Método de pagamento necessário.',
      },
    };

    const errorInfo = businessErrorMap[error.constructor.name] || {
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      message: error.message || 'Erro de negócio não especificado.',
    };

    return {
      success: false,
      statusCode: errorInfo.status,
      ...context,
      error: {
        type: 'business_error',
        code: error.constructor.name,
        message: errorInfo.message,
      },
    };
  }

  private handleHttpError(
    error: HttpException,
    context: { timestamp: string; path: string; method: string },
  ) {
    const response = error.getResponse();
    const message =
      typeof response === 'string' ? response : (response as any).message;

    return {
      success: false,
      statusCode: error.getStatus(),
      ...context,
      error: {
        type: 'http_error',
        message: message || 'Erro HTTP.',
      },
    };
  }

  private handleUnknownError(
    error: unknown,
    context: { timestamp: string; path: string; method: string },
  ) {
    const message =
      error instanceof Error ? error.message : 'Erro interno do servidor.';

    return {
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      ...context,
      error: {
        type: 'internal_error',
        message: 'Erro interno do servidor. Nossa equipe foi notificada.',
        ...(process.env.NODE_ENV === 'development' && {
          details: message,
          stack: error instanceof Error ? error.stack : undefined,
        }),
      },
    };
  }

  private logBillingError(
    exception: unknown,
    request: any,
    errorResponse: any,
  ) {
    const logData = {
      timestamp: errorResponse.timestamp,
      method: request.method,
      path: request.path,
      statusCode: errorResponse.statusCode,
      errorType: errorResponse.error?.type || 'unknown',
      errorCode: errorResponse.error?.code,
      userAgent: request.get('User-Agent'),
      ip: request.ip,
      workspaceId: request.params?.workspaceId || request.body?.workspaceId,
      subscriptionId: request.params?.subscriptionId,
    };

    // Log diferenciado por tipo de erro
    if (errorResponse.statusCode >= 500) {
      this.logger.error('🚨 Erro crítico de billing', {
        ...logData,
        exception: exception instanceof Error ? exception.stack : exception,
      });
    } else if (errorResponse.statusCode >= 400) {
      this.logger.warn('⚠️ Erro de cliente em billing', logData);
    } else {
      this.logger.log('ℹ️ Evento de billing processado', logData);
    }

    // Log específico para erros do Stripe
    if (this.isStripeError(exception)) {
      this.logger.error('💳 Erro específico do Stripe', {
        ...logData,
        stripeError: {
          type: (exception as any).type,
          code: (exception as any).code,
          message: (exception as any).message,
        },
      });
    }
  }
}
