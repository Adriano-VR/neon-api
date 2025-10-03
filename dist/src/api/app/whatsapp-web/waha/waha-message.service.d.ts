export declare class WahaMessageService {
    private readonly logger;
    private readonly axiosInstance;
    constructor();
    sendTextMessage(sessionId: string, to: string, text: string, options?: any): Promise<any>;
    sendMediaMessage(sessionId: string, to: string, media: any, caption?: string, options?: any): Promise<any>;
    sendLocationMessage(sessionId: string, to: string, location: any, options?: any): Promise<any>;
    sendContactMessage(sessionId: string, to: string, contact: any, options?: any): Promise<any>;
    getMessages(sessionId: string, chatId: string, options?: {
        limit?: number;
        offset?: number;
    }): Promise<any>;
    markMessagesAsRead(sessionId: string, chatId: string, messageIds?: string[]): Promise<any>;
    sendTypingIndicator(sessionId: string, chatId: string, duration?: number): Promise<any>;
    sendMessage(sessionId: string, messageData: any): Promise<any>;
    getReceivedMessages(sessionId: string, options?: {
        limit?: number;
        offset?: number;
        fromMe?: boolean;
    }): Promise<any>;
    resendMessage(sessionId: string, messageId: string, to: string): Promise<any>;
    deleteMessage(sessionId: string, messageId: string): Promise<any>;
}
