import { Message, MessageId } from 'whatsapp-web.js';
export interface SenderAndDestination {
    entity: 'USER' | 'CONTACT' | 'AGENT' | 'CREDENTIAL' | 'TASK';
    identifier: string;
    name?: string;
    app: 'WEB_CHAT' | 'WHATSAPP_WEB' | 'WHATSAPP_API' | 'INSTAGRAM' | 'TELEGRAM' | 'AGENT' | 'TASK_WORKER';
}
export interface WebhookRequest {
    session_id: string;
    sender: SenderAndDestination;
    destination: SenderAndDestination;
    content: {
        type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE';
        payload: {
            text: string;
        };
    };
    metadata: any;
    timestamp: string;
}
export interface MessageWithParticipant extends Message {
    id: MessageId & {
        participant?: string;
    };
}
