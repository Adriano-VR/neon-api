import { OnGatewayConnection, OnGatewayDisconnect, WsResponse } from '@nestjs/websockets';
import { Observable } from 'rxjs';
import { Server, Socket } from 'socket.io';
export declare class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private readonly logger;
    private connectedClients;
    private isServerReady;
    private waitForServerReady;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): Promise<void>;
    handleChatMessage(data: any, client: Socket): WsResponse<any>;
    handleNotification(data: any, client: Socket): WsResponse<any>;
    handleJoinRoom(room: string, client: Socket): WsResponse<any>;
    handleLeaveRoom(room: string, client: Socket): WsResponse<any>;
    handleTypingStatus(data: {
        room: string;
        isTyping: boolean;
        userId?: string;
    }, client: Socket): void;
    handleBulkDataRequest(data: any, client: Socket): Observable<WsResponse<any>>;
    emitToClient(clientId: string, event: string, data: any): boolean;
    broadcastToAll(event: string, data: any): void;
    emitToRoom(room: string, event: string, data: any): Promise<void>;
    getConnectionStats(): {
        connectedClients: number;
        rooms: number;
        hasAdapter: boolean;
        timestamp: string;
    };
    testWebSocket(room: string, message: string): Promise<boolean>;
}
