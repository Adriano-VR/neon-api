import { PrismaService } from '../../prisma/prisma.service';
import { ChatService } from '../chat/chat.service';
import { WidgetContactService } from './widget-contact.service';
import { Response } from 'express';
export interface WidgetChatRequest {
    message: string;
    agentId: string;
    userId: string;
    threadId?: string;
    isWidget?: boolean;
}
export declare class WidgetChatService {
    private readonly prisma;
    private readonly chatService;
    private readonly widgetContactService;
    private readonly logger;
    constructor(prisma: PrismaService, chatService: ChatService, widgetContactService: WidgetContactService);
    processWidgetChat(request: WidgetChatRequest, req: any, res: Response): Promise<void>;
    private createOrGetTempUser;
    private createWidgetThread;
    private saveUserMessage;
    private processAgentResponse;
}
