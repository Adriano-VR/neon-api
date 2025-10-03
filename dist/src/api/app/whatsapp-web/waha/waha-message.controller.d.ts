import { WahaMessageService } from './waha-message.service';
export declare class WahaMessageController {
    private readonly wahaMessageService;
    constructor(wahaMessageService: WahaMessageService);
    sendTextMessage(sessionId: string, body: {
        to: string;
        text: string;
        options?: any;
    }): Promise<any>;
    sendMediaMessage(sessionId: string, body: {
        to: string;
        media: any;
        caption?: string;
        options?: any;
    }): Promise<any>;
    sendLocationMessage(sessionId: string, body: {
        to: string;
        location: any;
        options?: any;
    }): Promise<any>;
    sendContactMessage(sessionId: string, body: {
        to: string;
        contact: any;
        options?: any;
    }): Promise<any>;
    getMessages(sessionId: string, chatId: string, limit?: string, offset?: string): Promise<any>;
    markMessagesAsRead(sessionId: string, body: {
        chatId: string;
        messageIds?: string[];
    }): Promise<any>;
    sendTypingIndicator(sessionId: string, body: {
        chatId: string;
        duration?: number;
    }): Promise<any>;
}
