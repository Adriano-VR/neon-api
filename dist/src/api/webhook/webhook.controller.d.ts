import { RequestBodyWebhookType } from './dto/request-body-webhook';
import { WebhookService } from './webhook.service';
export declare class WebhookController {
    private readonly webhookService;
    constructor(webhookService: WebhookService);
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
}
