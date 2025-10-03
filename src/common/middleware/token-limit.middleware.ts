import {
  Injectable,
  NestMiddleware,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TokenUsageService } from '../../services/token-usage.service';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    workspaceId?: string;
    [key: string]: any;
  };
}

@Injectable()
export class TokenLimitMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TokenLimitMiddleware.name);

  constructor(private readonly tokenUsageService: TokenUsageService) {}

  async use(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      // Verificar se é uma requisição de chat que precisa de verificação
      if (!this.shouldCheckLimits(req)) {
        return next();
      }

      const user = req.user;
      if (!user?.id) {
        this.logger.warn(
          '🟡 Usuário não autenticado para verificação de limites',
        );
        return next();
      }

      // Buscar workspaceId se não estiver no user
      let workspaceId = user.workspaceId;
      if (!workspaceId) {
        // Extrair workspaceId do body ou params se necessário
        workspaceId = req.body?.workspaceId || req.params?.workspaceId;
      }

      if (!workspaceId) {
        this.logger.warn(
          '🟡 WorkspaceId não encontrado para verificação de limites',
        );
        return next();
      }

      // Estimar tokens da requisição (implementação básica)
      const estimatedTokens = this.estimateRequestTokens(req);

      this.logger.log(`🔍 Verificando limites de tokens`, {
        userId: user.id,
        workspaceId,
        estimatedTokens,
        endpoint: req.path,
      });

      // Verificar limites
      const limitCheck = await this.tokenUsageService.checkUsageLimits(
        workspaceId,
        user.id,
        estimatedTokens,
      );

      if (!limitCheck.allowed) {
        this.logger.warn(`🚫 Limite de tokens atingido`, {
          userId: user.id,
          workspaceId,
          reason: limitCheck.reason,
          currentUsage: limitCheck.currentUsage,
        });

        throw new ForbiddenException({
          message: limitCheck.reason || 'Limite de tokens atingido',
          error: 'TOKEN_LIMIT_EXCEEDED',
          details: {
            currentUsage: limitCheck.currentUsage,
            limits: limitCheck.limits,
          },
        });
      }

      // Adicionar informações de limite à requisição para uso posterior
      req['tokenLimits'] = limitCheck.limits;
      req['estimatedTokens'] = estimatedTokens;

      this.logger.log(`✅ Verificação de limites passou`, {
        userId: user.id,
        workspaceId,
        estimatedTokens,
      });

      next();
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error('❌ Erro na verificação de limites:', error);
      // Em caso de erro, permitir a requisição (fail-safe)
      next();
    }
  }

  /**
   * Determina se a requisição deve ter limites verificados
   */
  private shouldCheckLimits(req: AuthenticatedRequest): boolean {
    const path = req.path;
    const method = req.method;

    // Verificar apenas requisições POST para endpoints de chat
    if (method !== 'POST') {
      return false;
    }

    // Lista de endpoints que devem ser verificados
    const chatEndpoints = [
      '/chat/stream',
      '/api/chat/stream',
      '/chat/message',
      '/api/chat/message',
    ];

    return chatEndpoints.some((endpoint) => path.includes(endpoint));
  }

  /**
   * Estima o número de tokens que a requisição vai usar
   * Esta é uma implementação básica - pode ser refinada
   */
  private estimateRequestTokens(req: AuthenticatedRequest): number {
    try {
      const message = req.body?.message || '';
      const context = req.body?.context || '';
      const instructions = req.body?.instructions || '';

      // Estimar tokens de entrada (prompt do usuário + contexto + instruções)
      const inputText = `${message} ${context} ${instructions}`;
      const estimatedInputTokens =
        this.tokenUsageService.calculateTokens(inputText);

      // Estimar tokens de saída (resposta estimada - assumir uma resposta média)
      const estimatedOutputTokens = Math.max(
        Math.ceil(estimatedInputTokens * 0.5), // 50% do input como resposta
        100, // Mínimo de 100 tokens para resposta
      );

      const totalEstimated = estimatedInputTokens + estimatedOutputTokens;

      this.logger.debug(`📊 Tokens estimados`, {
        inputTokens: estimatedInputTokens,
        outputTokens: estimatedOutputTokens,
        totalTokens: totalEstimated,
        inputLength: inputText.length,
      });

      return totalEstimated;
    } catch (error) {
      this.logger.error('❌ Erro ao estimar tokens:', error);
      // Retornar uma estimativa conservadora em caso de erro
      return 500;
    }
  }
}
