import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TokenUsageService } from '../../services/token-usage.service';
interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        workspaceId?: string;
        [key: string]: any;
    };
}
export declare class TokenLimitMiddleware implements NestMiddleware {
    private readonly tokenUsageService;
    private readonly logger;
    constructor(tokenUsageService: TokenUsageService);
    use(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    private shouldCheckLimits;
    private estimateRequestTokens;
}
export {};
