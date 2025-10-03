import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { PrismaService } from '../../../prisma/prisma.service';
import { CryptoService } from '../../../utils/crypto';

export interface AgnoDialog {
  session_id: string;
  sender: {
    entity: 'CONTACT' | 'AGENT' | 'USER' | 'credential';
    identifier: string;
    app: 'WHATSAPP_API' | 'AGENT' | 'WEB_CHAT';
  };
  destination: {
    entity: 'CONTACT' | 'AGENT' | 'USER' | 'credential';
    identifier: string;
    app: 'WHATSAPP_API' | 'AGENT' | 'WEB_CHAT';
  };
  content: {
    type: 'text' | 'image' | 'video' | 'audio' | 'file';
    payload: {
      text: string;
    };
  };
  metadata?: any;
  timestamp: string;
  agent?: any;
}

export interface AgnoResponse {
  session_id: string;
  sender: {
    entity: 'CONTACT' | 'AGENT' | 'USER' | 'credential';
    identifier: string;
    app: 'WHATSAPP_API' | 'AGENT' | 'WEB_CHAT';
  };
  destination: {
    entity: 'CONTACT' | 'AGENT' | 'USER' | 'credential';
    identifier: string;
    app: 'WHATSAPP_API' | 'AGENT' | 'WEB_CHAT';
  };
  content: {
    type: 'text' | 'image' | 'video' | 'audio' | 'file';
    payload: {
      text: string;
    };
  };
  metadata?: any;
  timestamp: string;
  agent?: any;
}

@Injectable()
export class AgnoAgentService {
  private readonly logger = new Logger(AgnoAgentService.name);
  private readonly axiosInstance: AxiosInstance;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly cryptoService: CryptoService,
  ) {
    const agnoBaseUrl = this.configService.get<string>(
      'AGNO_BASE_URL',
      'http://localhost:8080',
    );

    this.axiosInstance = axios.create({
      baseURL: agnoBaseUrl,
      timeout: 120000, // 120 segundos (aumentado de 30 para 120)
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para logs
    this.axiosInstance.interceptors.request.use(
      (config) => {
        this.logger.log(
          `🚀 Requisição para Agno: ${config.method?.toUpperCase()} ${config.url}`,
          {
            url: config.url,
            method: config.method,
            data: config.data
              ? JSON.stringify(config.data).substring(0, 200) + '...'
              : undefined,
          },
        );
        return config;
      },
      (error) => {
        this.logger.error('❌ Erro na requisição para Agno', {
          error: error.message,
        });
        return Promise.reject(new Error(error.message));
      },
    );

    this.axiosInstance.interceptors.response.use(
      (response) => {
        this.logger.log(`✅ Resposta do Agno: ${response.status}`, {
          url: response.config.url,
          status: response.status,
          data: response.data
            ? JSON.stringify(response.data).substring(0, 200) + '...'
            : undefined,
        });
        return response;
      },
      (error) => {
        this.logger.error('❌ Erro na resposta do Agno', {
          url: error.config?.url,
          status: error.response?.status,
          message: error.message,
          data: error.response?.data,
        });
        return Promise.reject(new Error(error.message));
      },
    );
  }

  /**
   * Gera uma resposta simulada do agente baseada nas instruções
   */
  private generateAgentResponse(agent: any, message: string): string {
    const instructions =
      agent.instructions || 'Responda de forma amigável e útil.';

    // Se as instruções pedem para contar piadas
    if (instructions.toLowerCase().includes('piada')) {
      const piadas = [
        'Por que o livro de matemática está triste? Porque tem muitos problemas! 😄',
        'O que o zero disse para o oito? Bonito cinto! 😂',
        'Por que o computador foi ao médico? Porque estava com vírus! 🤖',
        'Qual é o contrário de volátil? Vem cá sobrinho! 😆',
        'Por que o pinheiro não se perde? Porque ele tem uma pinha! 🌲',
      ];
      return piadas[Math.floor(Math.random() * piadas.length)];
    }

    // Resposta padrão baseada no contexto da mensagem
    if (
      message.toLowerCase().includes('olá') ||
      message.toLowerCase().includes('oi')
    ) {
      return `Olá! Sou o ${agent.name}. Como posso ajudá-lo hoje? 😊`;
    }

    return `Olá! Sou o ${agent.name}. ${instructions} Estou aqui para ajudá-lo! 🤖`;
  }

  /**
   * Busca o modelo e sua API key descriptografada
   */
  private async getModelAndApiKey(
    agent: any,
  ): Promise<{ modelSlug: string; apiKey: string } | null> {
    try {
      // Buscar o modelo do agente com suas configurações
      const model = await this.prisma.model.findUnique({
        where: { id: agent.modelId },
        include: {
          provider: {
            select: {
              slug: true,
              settings: true,
            },
          },
        },
      });

      if (!model || !model.provider) {
        this.logger.warn(
          `⚠️ Modelo ou provider não encontrado para: ${agent.modelId}`,
        );
        return null;
      }

      const provider = model.provider;
      if (!provider.settings) {
        this.logger.warn(`⚠️ Provider sem configurações: ${provider.slug}`);
        return null;
      }

      const settings = provider.settings as any;

      // Buscar API key baseada no tipo de modelo
      let apiKey: string | undefined;

      if (model.slug.includes('glm')) {
        // Modelo GLM (Z-AI)
        apiKey = settings.zai?.apiKey || settings.apiKey;
        if (!apiKey) {
          this.logger.warn(
            `⚠️ API key Z-AI não encontrada nas configurações do provider: ${provider.slug}`,
          );
          return null;
        }
        this.logger.log(`🔑 API key Z-AI obtida para modelo: ${model.slug}`);
      } else if (model.slug.includes('gpt') || model.slug.includes('openai')) {
        // Modelo OpenAI
        apiKey = settings.openai?.apiKey || settings.apiKey;
        if (!apiKey) {
          this.logger.warn(
            `⚠️ API key OpenAI não encontrada nas configurações do provider: ${provider.slug}`,
          );
          return null;
        }
        this.logger.log(`🔑 API key OpenAI obtida para modelo: ${model.slug}`);
      } else if (model.slug.includes('gemini')) {
        // Modelo Gemini
        apiKey = settings.gemini?.apiKey || settings.apiKey;
        if (!apiKey) {
          this.logger.warn(
            `⚠️ API key Gemini não encontrada nas configurações do provider: ${provider.slug}`,
          );
          return null;
        }
        this.logger.log(`🔑 API key Gemini obtida para modelo: ${model.slug}`);
      } else {
        // Fallback para API key genérica
        apiKey = settings.apiKey;
        if (!apiKey) {
          this.logger.warn(
            `⚠️ API key não encontrada nas configurações do provider: ${provider.slug}`,
          );
          return null;
        }
        this.logger.log(
          `🔑 API key genérica obtida para modelo: ${model.slug}`,
        );
      }

      return {
        modelSlug: model.slug,
        apiKey: apiKey,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao buscar modelo e API key: ${error.message}`);
      return null;
    }
  }

  /**
   * Executa um agente no Agno com uma mensagem específica
   */
  async executeAgent(
    message: string,
    sessionId: string,
    agent: any,
    contactId: string,
    credentialId: string,
  ): Promise<AgnoResponse | null> {
    let modelInfo: { modelSlug: string; apiKey: string } | null = null;

    try {
      this.logger.log(`🤖 Executando agente: ${agent.name}`, {
        agentId: agent.id,
        agentSlug: agent.slug,
        sessionId,
        contactId,
        messageLength: message.length,
      });

      // Buscar modelo e API key
      modelInfo = await this.getModelAndApiKey(agent);
      if (!modelInfo) {
        this.logger.warn(
          `⚠️ Não foi possível obter modelo e API key para o agente: ${agent.name}`,
        );
        throw new Error('Modelo ou API key não encontrados');
      }

      this.logger.log(`🔧 Usando modelo: ${modelInfo.modelSlug}`, {
        agentId: agent.id,
        modelSlug: modelInfo.modelSlug,
      });

      // Preparar payload para o Agno
      const agnoPayload: AgnoDialog = {
        session_id: sessionId,
        sender: {
          entity: 'CONTACT',
          identifier: contactId,
          app: 'WHATSAPP_API',
        },
        destination: {
          entity: 'AGENT',
          identifier: agent.id,
          app: 'AGENT',
        },
        content: {
          type: 'text',
          payload: {
            text: message,
          },
        },
        metadata: {
          credentialId,
          agentId: agent.id,
          agentSlug: agent.slug,
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
        agent: {
          id: agent.id,
          slug: agent.slug,
          name: agent.name,
          instructions: agent.instructions,
          currentModelId: agent.currentModelId,
          workspaceId: agent.workspaceId,
          // Adicionar campos necessários para o Agno
          provider: modelInfo.modelSlug.includes('glm') ? 'zai' : 'gemini', // Usar Z-AI para modelos GLM
          model: modelInfo.modelSlug.includes('glm-4-5')
            ? 'glm-4.5'
            : modelInfo.modelSlug, // Mapear modelo correto para Z-AI
          api_key: modelInfo.apiKey, // Usar a API key do app.settings
          base_url: modelInfo.modelSlug.includes('glm')
            ? 'https://api.z.ai/api/paas/v4'
            : undefined,
        },
      };

      // Fazer requisição para o Agno
      const response = await this.axiosInstance.post<AgnoResponse>(
        '/api/v1/webhook/whatsapp/webhook',
        agnoPayload,
      );

      // Verificar se a resposta contém erro
      const responseText = response.data.content?.payload?.text || '';
      if (
        responseText.includes('Erro ao processar mensagem') ||
        responseText.includes('User not found')
      ) {
        throw new Error(responseText);
      }

      this.logger.log(`✅ Agente executado com sucesso`, {
        agentId: agent.id,
        responseLength: response.data.content?.payload?.text?.length || 0,
        sessionId,
      });

      return response.data;
    } catch (error) {
      this.logger.error('❌ Erro ao executar agente no Agno', {
        agentId: agent.id,
        agentSlug: agent.slug,
        sessionId,
        error: error.message,
        response: error.response?.data,
      });

      // Verificar se é um erro de timeout ou conectividade
      const isTimeoutError = error.message.includes('timeout');
      const isConnectionError =
        error.message.includes('connect') || error.message.includes('network');
      const isConfigError = !modelInfo || !modelInfo.apiKey;

      // Se for erro de configuração (sem API key), usar resposta simulada
      if (isConfigError) {
        this.logger.warn('⚠️ Usando resposta simulada (sem API key)', {
          agentId: agent.id,
          agentName: agent.name,
          originalError: error.message,
          simulatedResponse: true,
        });

        let responseText = `🤖 Olá! Sou o ${agent.name}. ${agent.instructions || 'Como posso ajudar você hoje?'}`;

        if (agent.instructions && agent.instructions.includes('piada')) {
          responseText =
            '😄 Aqui vai uma piada sobre WhatsApp: Por que o WhatsApp foi ao médico? Porque estava com problemas de "conexão"! 📱💬';
        } else if (
          agent.instructions &&
          agent.instructions.includes('vendedor')
        ) {
          responseText =
            '👋 Olá! Sou o vendedor da agência de marketing. Como posso ajudar você hoje? Temos soluções incríveis para impulsionar seu negócio! 🚀';
        }

        return {
          session_id: sessionId,
          sender: {
            entity: 'AGENT',
            identifier: agent.id,
            app: 'AGENT',
          },
          destination: {
            entity: 'CONTACT',
            identifier: contactId,
            app: 'WHATSAPP_API',
          },
          content: {
            type: 'text',
            payload: {
              text: responseText,
            },
          },
          metadata: {
            simulated: true,
            errorMessage: error.message,
            agentId: agent.id,
            agentName: agent.name,
            timestamp: new Date().toISOString(),
          },
          timestamp: new Date().toISOString(),
          agent: {
            id: agent.id,
            slug: agent.slug,
            name: agent.name,
          },
        };
      }

      // Se for erro de timeout ou conectividade, retornar null para não enviar resposta
      if (isTimeoutError || isConnectionError) {
        this.logger.error(
          '❌ Erro de timeout/conectividade - não enviando resposta',
          {
            agentId: agent.id,
            agentName: agent.name,
            error: error.message,
            isTimeout: isTimeoutError,
            isConnection: isConnectionError,
          },
        );
        return null;
      }

      // Para outros tipos de erro, retornar null também
      this.logger.error('❌ Erro não tratado - não enviando resposta', {
        agentId: agent.id,
        agentName: agent.name,
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Verifica se o Agno está disponível
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.axiosInstance.get('/');
      return response.status === 200;
    } catch (error) {
      this.logger.warn('⚠️ Agno não está disponível', { error: error.message });
      return false;
    }
  }

  /**
   * Obtém informações sobre o agente no Agno
   */
  async getAgentInfo(agentSlug: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(
        `/api/v1/agents/${agentSlug}`,
      );
      return response.data;
    } catch (error) {
      this.logger.error('❌ Erro ao obter informações do agente', {
        agentSlug,
        error: error.message,
      });
      return null;
    }
  }
}
