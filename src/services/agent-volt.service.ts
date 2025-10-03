import { Injectable, Logger } from '@nestjs/common';
import { UIDataTypes, UIMessage, UITools } from 'ai';
import axios from 'axios';
import { AgentWithPayload } from 'src/api/chat/chat.service';
import { isObjectEmpty } from 'src/utils/is-object-empty';
import { Readable } from 'stream';
import { VoltAgentTextResponse } from './types-volt-agent';

@Injectable()
export class AgentVoltService {
  private readonly logger = new Logger(AgentVoltService.name);
  private readonly agentVoltBaseUrl =
    process.env.AGENTVOLT_BASE_URL || 'http://localhost:3141';
  private initializedAgents = new Set<string>();

  async isAgentInitialized(agentSlug: string): Promise<boolean> {
    return this.initializedAgents.has(agentSlug);
  }

  async initializeAgent(agentConfig: {
    slug: string;
    name: string;
    instructions: string;
    model: {
      temperature?: number;
      maxTokens?: number;
    };

  }): Promise<boolean> {
    try {
      this.logger.log(
        `🚀 Inicializando agente ${agentConfig.slug} no AgentVolt...`,
      );

      // Verificar se o AgentVolt está disponível
      const isConnected = await this.testConnection();
      if (!isConnected) {
        throw new Error('AgentVolt não está disponível');
      }

      // Verificar se o agente existe no VoltAgent
      const response = await axios.get(`${this.agentVoltBaseUrl}/agents`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status !== 200) {
        throw new Error(
          `Falha ao verificar agentes: ${response.status} ${response.statusText}`,
        );
      }

      const result = response.data;
      const agentExists = result.data.some(
        (agent: any) => agent.id === agentConfig.slug,
      );

      if (!agentExists) {
        this.logger.warn(
          `⚠️ Agente ${agentConfig.slug} não encontrado no VoltAgent. Usando dynamic-agent como fallback.`,
        );
        // Usar dynamic-agent como fallback para agentes que não existem no VoltAgent
        agentConfig.slug = 'dynamic-agent';
      }

      this.initializedAgents.add(agentConfig.slug);
      this.logger.log(
        `✅ Agente ${agentConfig.slug} está disponível no AgentVolt`,
      );
      return true;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao inicializar agente ${agentConfig.slug}:`,
        error,
      );
      return false;
    }
  }

  async streamWithAgentVolt(
    agentSlug: string,
    message: string | null,
    userId: string,
    conversationId: string,
    agentConfig: AgentWithPayload,
    options: {
      contextLimit?: number;
      temperature?: number;
      maxTokens?: number;
    } = {},
  ): Promise<Readable> {
    try {
      // Verificar se o agente existe no VoltAgent
      const agentsResponse = await axios.get(`${this.agentVoltBaseUrl}/agents`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (agentsResponse.status !== 200) {
        throw new Error(
          `Falha ao verificar agentes: ${agentsResponse.status} ${agentsResponse.statusText}`,
        );
      }

      const agentsResult = agentsResponse.data;
      const agentExists = agentsResult.data.some(
        (agent: any) => agent.id === agentSlug,
      );

      let actualAgentSlug = agentSlug;

      if (!agentExists) {
        this.logger.warn(
          `⚠️ Agente ${agentSlug} não encontrado no VoltAgent. Usando dynamic-agent com instruções personalizadas.`,
        );
        actualAgentSlug = 'dynamic-agent';
      }

      this.logger.log(
        `🤖 Enviando mensagem para agente ${actualAgentSlug} no AgentVolt...`,
      );

      const userMessage: UIMessage<unknown, UIDataTypes, UITools> = {
        id: userId,
        role: 'user',
        parts: [
          {
            type: 'text',
            text: message || '',
          }
        ]
      }

      // Se o agente não existe no VoltAgent, incluir as instruções personalizadas no payload
      const payload: any = {
        input: [userMessage],
        options: {
          userId,
          conversationId,
          contextLimit: options.contextLimit || 10,
          temperature: options.temperature || 0.7,
          maxTokens: options.maxTokens || 1000,
        },
      };


      // Se estamos usando dynamic-agent como fallback, incluir as instruções do agente original
      if (!agentExists && agentConfig) {
        payload.systemInstructions = agentConfig.instructions;
        payload.agentName = agentConfig.name;
        payload.agentDescription = agentConfig.description;

        const wuzapiCredentials =
          agentConfig.credentials && agentConfig.credentials.length > 0
            ? agentConfig.credentials.find(
              (credential) =>
                credential.mcpServer?.id === 'whatsapp-mcp-server',
            )
            : null;



        const token =
          wuzapiCredentials &&
            wuzapiCredentials.settings &&
            typeof wuzapiCredentials.settings === 'object' &&
            'token' in wuzapiCredentials.settings
            ? (wuzapiCredentials.settings as any).token
            : null;

        //mock de agentConfig.mcpServers
        let mcpServers = agentConfig.mcpServers || {};

        if (
          mcpServers &&
          !isObjectEmpty(mcpServers) &&
          (agentConfig.mcpServers as any).servers['whatsapp-mcp-server'] &&
          token
        ) {

          // Copia toda a configuração existente do servidor whatsapp-mcp-server
          const whatsappServerConfig = {
            ...(agentConfig.mcpServers as any).servers['whatsapp-mcp-server'],
          };

          // Adiciona o requestInit com o token
          whatsappServerConfig.requestInit = {
            headers: {
              token: token,
            },
          };

          console.log(whatsappServerConfig, `whatsappServerConfig2222`);

          mcpServers = {
            servers: {
              ...(agentConfig.mcpServers as any).servers,
              'whatsapp-mcp-server': whatsappServerConfig,
            },
          };

          console.log(mcpServers, `mcpServers-modified`);
          if (
            mcpServers.servers &&
            mcpServers.servers['whatsapp-mcp-server'] &&
            mcpServers.servers['whatsapp-mcp-server'].requestInit &&
            mcpServers.servers['whatsapp-mcp-server'].requestInit.headers &&
            mcpServers.servers['whatsapp-mcp-server'].requestInit.headers.token
          ) {
            console.log(
              mcpServers.servers['whatsapp-mcp-server'],
              `mcpServers.servers["whatsapp-mcp-server"]22`,
            );
          }
        }



        // Incluir configuração completa do agente (padrão Agno)
        payload.options.context = {
          name: agentConfig.name,
          description: agentConfig.description,
          instructions: agentConfig.instructions,
          model: agentConfig.model || {},
          tools: agentConfig.tools || [],
          mcpServers: mcpServers,
          subagents: agentConfig.subagents.map((subagent: AgentWithPayload) => ({
            name: subagent.name,
            description: subagent.description,
            instructions: subagent.instructions,
            model: subagent.model || {},
            tools: subagent.tools || [],
          })),
          storage: agentConfig.vectorStore || {}
        };

        console.log(payload.options.context, `payload.options.context`);

        this.logger.log(
          `📝 Incluindo instruções personalizadas para agente ${agentSlug}: ${agentConfig.instructions.substring(0, 100)}...`,
        );
        this.logger.log(
          `🔧 Configuração completa do agente incluída no payload`,
        );
      }


      const response = await axios.post(
        `${this.agentVoltBaseUrl}/agents/${actualAgentSlug}/chat`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          responseType: 'stream',
          timeout: 300000,
        },
      );

      if (response.status !== 200) {
        throw new Error(
          `Erro no AgentVolt: ${response.status} ${response.statusText}`,
        );
      }

      if (!response.data) {
        throw new Error('Resposta do AgentVolt não contém data stream');
      }

      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao fazer stream com AgentVolt:`, error);
      throw error;
    }
  }

  async voltAgentAgentText(
    agentSlug: string,
    message: string,
    userId: string,
    conversationId: string,
    agentConfig: AgentWithPayload,
    options: {
      contextLimit?: number;
      temperature?: number;
      maxTokens?: number;
    } = {},
  ): Promise<VoltAgentTextResponse> {
    try {
      console.log('Eviando Mensagem para o AgentVolt Text');
      const payload: any = {
        input: message,
        options: {
          userId,
          conversationId,
          contextLimit: options.contextLimit || 10,
          temperature: options.temperature || 0.7,
          maxTokens: options.maxTokens || 1000,
        },
      };

      payload.options.context = {
        name: agentConfig.name,
        description: agentConfig.description,
        instructions: agentConfig.instructions,
        model: agentConfig.model || {},
        tools: agentConfig.tools || [],
        mcpServers: agentConfig.mcpServers || {},
      };

      console.log('Payload AgentVolt Text', payload);
      const url = `${this.agentVoltBaseUrl}/agents/${agentSlug}/text`;
      console.log('URL AgentVolt Text', url);

      const response = await axios.post<VoltAgentTextResponse>(url, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 60000, // 60 segundos
      });

      const responseJson = response.data;
      console.log('Response AgentVolt Text', responseJson);

      if (response.status !== 200) {
        throw new Error(
          `Erro no AgentVolt: ${response.status} ${response.statusText}`,
        );
      }
      return responseJson;
    } catch (error) {
      console.log('Error AgentVolt Text', error);

      // Verificar se é erro de timeout
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        throw new Error('Timeout: AgentVolt não respondeu em 60 segundos');
      }

      // Verificar se é erro de conectividade
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new Error('Erro de conectividade: AgentVolt não está disponível');
      }

      throw error;
    }
  }

  private async testConnection(): Promise<boolean> {
    try {
      // Testar conexão usando o endpoint de agentes
      const response = await axios.get(`${this.agentVoltBaseUrl}/agents`, {
        timeout: 5000, // 5 segundos
      });

      return response.status === 200;
    } catch (error) {
      this.logger.warn(`⚠️ AgentVolt não está disponível: ${error.message}`);
      return false;
    }
  }
}
