import { Response } from 'express';
import { WidgetChatService } from './widget-chat.service';
interface WidgetChatRequest {
    message: string;
    agentId: string;
    userId: string;
    threadId?: string;
    isWidget?: boolean;
}
export declare class WidgetChatController {
    private readonly widgetChatService;
    constructor(widgetChatService: WidgetChatService);
    streamChat(body: WidgetChatRequest, req: any, res: Response): Promise<void>;
}
export {};
