import { EventsGateway } from './events.gateway';
export declare class WebSocketService {
    private eventsGateway;
    private readonly logger;
    constructor(eventsGateway: EventsGateway);
    notifyClient(clientId: string, type: string, data: any): Promise<boolean>;
    notifyAll(type: string, data: any): Promise<void>;
    notifyRoom(room: string, type: string, data: any): Promise<void>;
    emitChatUpdate(room: string, message: any): Promise<void>;
    emitAgentStatusUpdate(agentId: string, status: string, data?: any): Promise<void>;
    emitTaskUpdate(taskId: string, status: string, data?: any): Promise<void>;
    emitThreadUpdate(threadId: string, type: string, data: any): Promise<void>;
    getConnectionStats(): {
        connectedClients: number;
        rooms: number;
        hasAdapter: boolean;
        timestamp: string;
    };
    emitCustomEvent(target: 'all' | 'client' | 'room', targetId: string | null, event: string, data: any): Promise<boolean>;
}
