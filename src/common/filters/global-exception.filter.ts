import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Determinar o status HTTP
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // Determinar a mensagem de erro
    let message = 'Erro interno do servidor';
    let errorDetails = {};

    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any)?.message || exception.message;
      errorDetails = exceptionResponse as any;
    } else if (exception instanceof Error) {
      message = exception.message;
      errorDetails = {
        name: exception.name,
        stack: exception.stack,
      };
    } else {
      errorDetails = { unknownError: exception };
    }

    // Log estruturado do erro
    this.logger.error('🚨 Erro não tratado capturado pelo filtro global', {
      timestamp: new Date().toISOString(),
      method: request.method,
      url: request.url,
      status,
      message,
      userAgent: request.get('User-Agent'),
      ip: request.ip,
      errorDetails,
    });

    // Verificar se é um erro crítico que pode derrubar a aplicação
    if (this.isCriticalError(exception)) {
      this.logger.error(
        '🚨 ERRO CRÍTICO DETECTADO - Aplicação pode ser afetada',
        {
          errorType:
            exception instanceof Error ? exception.constructor.name : 'Unknown',
          message:
            exception instanceof Error ? exception.message : String(exception),
          stack: exception instanceof Error ? exception.stack : undefined,
        },
      );
    }

    // Resposta de erro estruturada
    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: this.sanitizeErrorMessage(message),
      ...(process.env.NODE_ENV === 'development' && {
        details: errorDetails,
        stack: exception instanceof Error ? exception.stack : undefined,
      }),
    };

    // Enviar resposta
    response.status(status).json(errorResponse);
  }

  /**
   * Verifica se o erro é crítico e pode derrubar a aplicação
   */
  private isCriticalError(exception: unknown): boolean {
    if (!(exception instanceof Error)) {
      return false;
    }

    const criticalErrorTypes = [
      'UnhandledPromiseRejection',
      'UncaughtException',
      'RangeError',
      'ReferenceError',
      'SyntaxError',
      'TypeError',
      'URIError',
    ];

    const criticalErrorMessages = [
      'memory',
      'heap',
      'stack overflow',
      'maximum call stack size exceeded',
      'process out of memory',
      'connection closed',
      'socket hang up',
      'read ECONNRESET',
      'write ECONNRESET',
      'connect ETIMEDOUT',
      'connect ECONNREFUSED',
    ];

    // Verificar tipo de erro
    if (criticalErrorTypes.includes(exception.constructor.name)) {
      return true;
    }

    // Verificar mensagem de erro
    const errorMessage = exception.message.toLowerCase();
    return criticalErrorMessages.some((criticalMsg) =>
      errorMessage.includes(criticalMsg.toLowerCase()),
    );
  }

  /**
   * Sanitiza mensagens de erro para não expor informações sensíveis
   */
  private sanitizeErrorMessage(message: any): string {
    // Converter para string se não for
    let messageStr: string;
    if (Array.isArray(message)) {
      messageStr = message.join(', ');
    } else if (typeof message === 'object') {
      messageStr = JSON.stringify(message);
    } else {
      messageStr = String(message || 'Erro desconhecido');
    }

    // Remover informações sensíveis
    const sensitivePatterns = [
      /password\s*[:=]\s*\S+/gi,
      /token\s*[:=]\s*\S+/gi,
      /key\s*[:=]\s*\S+/gi,
      /secret\s*[:=]\s*\S+/gi,
      /api[_-]?key\s*[:=]\s*\S+/gi,
      /database\s*url\s*[:=]\s*\S+/gi,
      /connection\s*string\s*[:=]\s*\S+/gi,
    ];

    let sanitizedMessage = messageStr;
    sensitivePatterns.forEach((pattern) => {
      sanitizedMessage = sanitizedMessage.replace(pattern, '[REDACTED]');
    });

    return sanitizedMessage;
  }
}
