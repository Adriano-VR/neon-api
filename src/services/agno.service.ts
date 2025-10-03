import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AgnoService {
  private readonly logger = new Logger(AgnoService.name);
  private readonly agnoBaseUrl =
    process.env.AGNO_BASE_URL || 'http://localhost:8080';

  async streamWithAgno(
    message: string,
    agentId: string,
    userId: string,
    threadId: string,
    agentConfig: {
      id: string;
      slug: string;
      name: string;
      instructions: string;
      model: {
        provider: string;
        modelName: string;
        temperature?: number;
        maxTokens?: number;
      };
      apiKey: string;
      baseUrl?: string;
      vectorStoreId?: string;
      credentials?: any;
      mcpServersJson?: any;
    },
  ): Promise<{ content: { payload: { text: string } } }> {
    try {
      this.logger.log(
        `🤖 Enviando mensagem para agente ${agentConfig.slug} no Agno...`,
      );

      // Preparar payload para o Agno
      const agnoPayload = {
        session_id: threadId,
        sender: {
          entity: 'user',
          identifier: userId,
          app: 'web-chat',
        },
        destination: {
          entity: 'agent',
          identifier: agentId,
          app: 'agent',
        },
        content: {
          type: 'text',
          payload: {
            text: message,
          },
        },
        metadata: {
          agentId: agentConfig.id,
          agentSlug: agentConfig.slug,
          userId,
          threadId,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
        agent: {
          id: agentConfig.id,
          slug: agentConfig.slug,
          name: agentConfig.name,
          instructions: agentConfig.instructions,
          currentModelId: agentConfig.id,
          workspaceId: agentConfig.id,
          provider:
            agentConfig.model.provider === 'zai'
              ? 'zai'
              : agentConfig.model.provider,
          model: agentConfig.model.modelName,
          api_key: agentConfig.apiKey,
          base_url: agentConfig.baseUrl || null,
          ...(agentConfig.vectorStoreId && {
            vectorStoreId: agentConfig.vectorStoreId,
          }),
          ...(agentConfig.credentials && {
            credentials: agentConfig.credentials,
          }),
          mcpServersJson: agentConfig.mcpServersJson,
        },
      };

      // Fazer requisição para o Agno
      const agnoResponse = await fetch(
        `${this.agnoBaseUrl}/api/v1/webhook/web-chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(agnoPayload),
        },
      );

      if (!agnoResponse.ok) {
        throw new Error(
          `Erro no Agno: ${agnoResponse.status} ${agnoResponse.statusText}`,
        );
      }

      const agnoResult = await agnoResponse.json();
      return agnoResult;
    } catch (error) {
      this.logger.error(`❌ Erro ao fazer stream com Agno:`, error);
      throw error;
    }
  }

  private async testConnection(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${this.agnoBaseUrl}/health`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      this.logger.warn(`⚠️ Agno não está disponível: ${error.message}`);
      return false;
    }
  }
}
