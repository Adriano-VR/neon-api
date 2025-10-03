import { ConfigService } from '@nestjs/config';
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
export declare class AgnoAgentService {
    private readonly configService;
    private readonly prisma;
    private readonly cryptoService;
    private readonly logger;
    private readonly axiosInstance;
    constructor(configService: ConfigService, prisma: PrismaService, cryptoService: CryptoService);
    private generateAgentResponse;
    private getModelAndApiKey;
    executeAgent(message: string, sessionId: string, agent: any, contactId: string, credentialId: string): Promise<AgnoResponse | null>;
    healthCheck(): Promise<boolean>;
    getAgentInfo(agentSlug: string): Promise<any>;
}
