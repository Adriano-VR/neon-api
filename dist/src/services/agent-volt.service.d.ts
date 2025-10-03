import { AgentWithPayload } from 'src/api/chat/chat.service';
import { Readable } from 'stream';
import { VoltAgentTextResponse } from './types-volt-agent';
export declare class AgentVoltService {
    private readonly logger;
    private readonly agentVoltBaseUrl;
    private initializedAgents;
    isAgentInitialized(agentSlug: string): Promise<boolean>;
    initializeAgent(agentConfig: {
        slug: string;
        name: string;
        instructions: string;
        model: {
            temperature?: number;
            maxTokens?: number;
        };
    }): Promise<boolean>;
    streamWithAgentVolt(agentSlug: string, message: string | null, userId: string, conversationId: string, agentConfig: AgentWithPayload, options?: {
        contextLimit?: number;
        temperature?: number;
        maxTokens?: number;
    }): Promise<Readable>;
    voltAgentAgentText(agentSlug: string, message: string, userId: string, conversationId: string, agentConfig: AgentWithPayload, options?: {
        contextLimit?: number;
        temperature?: number;
        maxTokens?: number;
    }): Promise<VoltAgentTextResponse>;
    private testConnection;
}
