import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class WhatsAppErrorInterceptor implements NestInterceptor {
  private readonly logger = new Logger(WhatsAppErrorInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((error) => {
        const request = context.switchToHttp().getRequest();
        const { method, url } = request;

        // Verificar se é uma requisição relacionada ao WhatsApp
        const isWhatsAppRequest = this.isWhatsAppRequest(url, method);

        if (isWhatsAppRequest) {
          this.logger.error('🚨 Erro em requisição WhatsApp interceptado', {
            method,
            url,
            error: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            sessionId: this.extractSessionId(request),
            credentialId: this.extractCredentialId(request),
          });

          // Se já é uma HttpException, apenas logar e repassar
          if (error instanceof HttpException) {
            this.logger.warn('📱 HttpException já tratada, repassando', {
              status: error.getStatus(),
              message: error.message,
            });
            return throwError(() => error);
          }

          // Tratar erros específicos do WhatsApp
          const handledError = this.handleWhatsAppError(error, request);
          return throwError(
            () => new HttpException(handledError, handledError.statusCode),
          );
        }

        // Para outras requisições, apenas repassar o erro
        return throwError(() => error);
      }),
    );
  }

  /**
   * Verifica se a requisição é relacionada ao WhatsApp
   */
  private isWhatsAppRequest(url: string, method: string): boolean {
    const whatsAppPatterns = [
      /\/whatsapp/i,
      /\/credential\/.*\/whatsapp/i,
      /\/session/i,
      /\/webhook/i,
    ];

    return whatsAppPatterns.some((pattern) => pattern.test(url));
  }

  /**
   * Extrai o sessionId da requisição
   */
  private extractSessionId(request: any): string | undefined {
    return (
      request.params?.sessionId ||
      request.body?.sessionId ||
      request.query?.sessionId
    );
  }

  /**
   * Extrai o credentialId da requisição
   */
  private extractCredentialId(request: any): string | undefined {
    return (
      request.params?.credentialId ||
      request.body?.credentialId ||
      request.query?.credentialId
    );
  }

  /**
   * Trata erros específicos do WhatsApp
   */
  private handleWhatsAppError(error: any, request: any): any {
    const sessionId = this.extractSessionId(request);
    const credentialId = this.extractCredentialId(request);

    // Erros de conexão
    if (this.isConnectionError(error)) {
      this.logger.warn('🔌 Erro de conexão WhatsApp detectado', {
        sessionId,
        credentialId,
        error: error.message,
      });

      return {
        statusCode: 503,
        message: 'Serviço WhatsApp temporariamente indisponível',
        error: 'CONNECTION_ERROR',
        sessionId,
        timestamp: new Date().toISOString(),
      };
    }

    // Erros de autenticação
    if (this.isAuthenticationError(error)) {
      this.logger.warn('🔐 Erro de autenticação WhatsApp detectado', {
        sessionId,
        credentialId,
        error: error.message,
      });

      return {
        statusCode: 401,
        message: 'Sessão WhatsApp expirada ou inválida',
        error: 'AUTHENTICATION_ERROR',
        sessionId,
        timestamp: new Date().toISOString(),
      };
    }

    // Erros de sessão
    if (this.isSessionError(error)) {
      this.logger.warn('📱 Erro de sessão WhatsApp detectado', {
        sessionId,
        credentialId,
        error: error.message,
      });

      return {
        statusCode: 400,
        message: 'Sessão WhatsApp inválida ou não encontrada',
        error: 'SESSION_ERROR',
        sessionId,
        timestamp: new Date().toISOString(),
      };
    }

    // Erros de criptografia
    if (this.isCryptographyError(error)) {
      this.logger.error('🔒 Erro de criptografia WhatsApp detectado', {
        sessionId,
        credentialId,
        error: error.message,
      });

      return {
        statusCode: 500,
        message: 'Erro interno de criptografia',
        error: 'CRYPTOGRAPHY_ERROR',
        sessionId,
        timestamp: new Date().toISOString(),
      };
    }

    // Outros erros
    this.logger.error('❌ Erro genérico WhatsApp detectado', {
      sessionId,
      credentialId,
      error: error.message,
      stack: error.stack,
    });

    return {
      statusCode: 500,
      message: 'Erro interno do servidor WhatsApp',
      error: 'INTERNAL_ERROR',
      sessionId,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Verifica se é um erro de conexão
   */
  private isConnectionError(error: any): boolean {
    const connectionErrors = [
      'connection closed',
      'socket hang up',
      'read ECONNRESET',
      'write ECONNRESET',
      'connect ETIMEDOUT',
      'connect ECONNREFUSED',
      'network error',
      'timeout',
    ];

    return connectionErrors.some((connError) =>
      error.message?.toLowerCase().includes(connError.toLowerCase()),
    );
  }

  /**
   * Verifica se é um erro de autenticação
   */
  private isAuthenticationError(error: any): boolean {
    const authErrors = [
      'logged out',
      'unauthorized',
      'forbidden',
      'invalid session',
      'session expired',
      'authentication failed',
    ];

    return authErrors.some((authError) =>
      error.message?.toLowerCase().includes(authError.toLowerCase()),
    );
  }

  /**
   * Verifica se é um erro de sessão
   */
  private isSessionError(error: any): boolean {
    const sessionErrors = [
      'session not found',
      'no matching sessions found',
      'invalid session',
      'session expired',
    ];

    return sessionErrors.some((sessionError) =>
      error.message?.toLowerCase().includes(sessionError.toLowerCase()),
    );
  }

  /**
   * Verifica se é um erro de criptografia
   */
  private isCryptographyError(error: any): boolean {
    const cryptoErrors = [
      'bad mac',
      'bad mac error',
      'cryptography error',
      'key error',
      'encryption error',
      'decryption error',
    ];

    return cryptoErrors.some((cryptoError) =>
      error.message?.toLowerCase().includes(cryptoError.toLowerCase()),
    );
  }
}
