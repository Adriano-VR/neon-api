import { Agent } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { PrismaService } from '../../prisma/prisma.service';
import { RequestBodyWebhookType } from './dto/request-body-webhook';
export declare class WebhookService {
    private readonly prisma;
    private readonly agentRepository;
    constructor(prisma: PrismaService, agentRepository: GenericRepositoryMethod<Agent>);
    handleWebhook(body: RequestBodyWebhookType): Promise<{
        timestamp: string;
        content: {
            type: "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "FILE";
            payload: {
                text: string;
            };
        };
        sender: {
            app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
            entity: "credential" | "AGENT" | "CONTACT" | "USER";
            identifier: string;
        };
        destination: {
            app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
            entity: "credential" | "AGENT" | "CONTACT" | "USER";
            identifier: string;
        };
        metadata?: any;
        session_id?: string | undefined;
    } | null>;
    private handleWhatsappApiWebhook;
    private handleWebChatWebhook;
    private handleWhatsappWebWebhook;
    private runAgent;
}
