import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { TokenUsageService } from '../../services/token-usage.service';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    workspaceId?: string;
    [key: string]: any;
  };
  body: any;
  tokenLimits?: any;
  estimatedTokens?: number;
}

@Injectable()
export class TokenUsageInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TokenUsageInterceptor.name);

  constructor(private readonly tokenUsageService: TokenUsageService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const startTime = Date.now();

    // Verificar se deve rastrear tokens
    if (!this.shouldTrackTokens(request)) {
      return next.handle();
    }

    const user = request.user;
    if (!user?.id) {
      return next.handle();
    }

    // Extrair informações da requisição
    const {
      message,
      agentId,
      threadId,
      workspaceId = user.workspaceId,
    } = request.body || {};

    if (!workspaceId || !agentId) {
      return next.handle();
    }

    this.logger.log(`📊 Iniciando rastreamento de tokens`, {
      userId: user.id,
      workspaceId,
      agentId,
      threadId,
    });

    return next.handle().pipe(
      tap(async (response) => {
        try {
          await this.recordTokenUsage({
            request,
            response,
            user,
            workspaceId,
            agentId,
            threadId,
            message,
            duration: Date.now() - startTime,
          });
        } catch (error) {
          this.logger.error('❌ Erro ao registrar uso de tokens:', error);
        }
      }),
      catchError(async (error) => {
        // Mesmo em caso de erro, tentar registrar o uso de tokens de entrada
        try {
          await this.recordTokenUsage({
            request,
            response: null,
            user,
            workspaceId,
            agentId,
            threadId,
            message,
            duration: Date.now() - startTime,
            hasError: true,
          });
        } catch (recordError) {
          this.logger.error(
            '❌ Erro ao registrar tokens após erro:',
            recordError,
          );
        }
        throw error;
      }),
    );
  }

  private shouldTrackTokens(request: AuthenticatedRequest): boolean {
    const path = request.url;
    const method = request.method;

    if (method !== 'POST') {
      return false;
    }

    const chatEndpoints = [
      '/chat/stream',
      '/api/chat/stream',
      '/chat/message',
      '/api/chat/message',
    ];

    return chatEndpoints.some((endpoint) => path.includes(endpoint));
  }

  private async recordTokenUsage({
    request,
    response,
    user,
    workspaceId,
    agentId,
    threadId,
    message,
    duration,
    hasError = false,
  }: {
    request: AuthenticatedRequest;
    response: any;
    user: any;
    workspaceId: string;
    agentId: string;
    threadId?: string;
    message: string;
    duration: number;
    hasError?: boolean;
  }) {
    try {
      // Buscar informações do agente para obter o modelo
      const agent = await this.getAgentModel(agentId);
      const model = agent?.currentModel?.slug || 'unknown';
      const provider = agent?.currentModel?.app?.slug || 'unknown';

      // Calcular tokens de entrada
      const inputTokens = this.tokenUsageService.calculateTokens(
        message,
        model,
      );

      // Calcular tokens de saída
      let outputTokens = 0;
      let dialogId: string | undefined;

      if (!hasError && response) {
        // Tentar extrair a resposta do agente
        const agentResponse = this.extractAgentResponse(response);
        if (agentResponse) {
          outputTokens = this.tokenUsageService.calculateTokens(
            agentResponse,
            model,
          );
        }

        // Tentar extrair dialogId se disponível
        dialogId = response?.dialogId || response?.data?.dialogId;
      }

      // Registrar uso de tokens
      await this.tokenUsageService.recordTokenUsage({
        workspaceId,
        userId: user.id,
        agentId,
        threadId,
        dialogId,
        inputTokens,
        outputTokens,
        model,
        provider,
        metadata: {
          duration,
          hasError,
          endpoint: request.url,
          userAgent: request.headers['user-agent'],
          timestamp: new Date().toISOString(),
        },
      });

      this.logger.log(`✅ Token usage registrado com sucesso`, {
        userId: user.id,
        workspaceId,
        agentId,
        threadId,
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        model,
        duration,
      });
    } catch (error) {
      this.logger.error('❌ Erro ao registrar token usage:', error);
    }
  }

  private async getAgentModel(agentId: string) {
    try {
      // Este seria um serviço injetado, mas para simplificar vou fazer a query direta
      // Em uma implementação real, injete o PrismaService ou AgentService
      const { PrismaClient } = require('@prisma/client');
      const prisma = new PrismaClient();

      const agent = await prisma.agent.findUnique({
        where: { id: agentId },
        include: {
          currentModel: {
            include: {
              app: true,
            },
          },
        },
      });

      await prisma.$disconnect();
      return agent;
    } catch (error) {
      this.logger.error('❌ Erro ao buscar modelo do agente:', error);
      return null;
    }
  }

  private extractAgentResponse(response: any): string | null {
    try {
      // Tentar diferentes estruturas de resposta
      if (typeof response === 'string') {
        return response;
      }

      if (response?.data?.content) {
        return response.data.content;
      }

      if (response?.content?.payload?.text) {
        return response.content.payload.text;
      }

      if (response?.message) {
        return response.message;
      }

      if (response?.text) {
        return response.text;
      }

      // Para respostas de streaming, pode ser mais complexo extrair o conteúdo
      // Esta é uma implementação básica
      return null;
    } catch (error) {
      this.logger.error('❌ Erro ao extrair resposta do agente:', error);
      return null;
    }
  }
}
