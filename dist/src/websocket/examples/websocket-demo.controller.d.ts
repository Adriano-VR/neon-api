import { ChatMessage, CustomEventPayload, NotificationData } from '../types/websocket.types';
import { WebSocketService } from '../websocket.service';
export declare class WebSocketDemoController {
    private readonly webSocketService;
    private readonly logger;
    constructor(webSocketService: WebSocketService);
    notifyClient(body: {
        clientId: string;
        notification: NotificationData;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    testRoom(room: string, body: {
        message: string;
    }): Promise<{
        success: boolean;
        message: string;
        room: string;
        data: {
            message: string;
        };
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        room?: undefined;
        data?: undefined;
    }>;
    notifyAll(notification: NotificationData): Promise<{
        success: boolean;
        message: string;
    }>;
    notifyRoom(body: {
        room: string;
        notification: NotificationData;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    simulateChatUpdate(body: {
        room: string;
        message: ChatMessage;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    updateAgentStatus(agentId: string, body: {
        status: string;
        data?: any;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    updateTask(taskId: string, body: {
        status: string;
        data?: any;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    updateThread(threadId: string, body: {
        type: string;
        data: any;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    emitCustomEvent(payload: CustomEventPayload): Promise<{
        success: boolean;
        message: string;
    }>;
    getStats(): {
        success: boolean;
        data: {
            connectedClients: number;
            rooms: number;
            hasAdapter: boolean;
            timestamp: string;
        };
        message?: undefined;
    } | {
        success: boolean;
        message: string;
        data?: undefined;
    };
}
