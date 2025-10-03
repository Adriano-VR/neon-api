import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { TokenUsageService } from '../../services/token-usage.service';
export declare class TokenUsageInterceptor implements NestInterceptor {
    private readonly tokenUsageService;
    private readonly logger;
    constructor(tokenUsageService: TokenUsageService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private shouldTrackTokens;
    private recordTokenUsage;
    private getAgentModel;
    private extractAgentResponse;
}
