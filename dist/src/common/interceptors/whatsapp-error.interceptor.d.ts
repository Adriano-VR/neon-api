import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
export declare class WhatsAppErrorInterceptor implements NestInterceptor {
    private readonly logger;
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private isWhatsAppRequest;
    private extractSessionId;
    private extractCredentialId;
    private handleWhatsAppError;
    private isConnectionError;
    private isAuthenticationError;
    private isSessionError;
    private isCryptographyError;
}
