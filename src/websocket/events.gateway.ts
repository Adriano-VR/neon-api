import { Logger, UseFilters, UseGuards } from '@nestjs/common';
import {
    ConnectedSocket,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
    WsResponse,
} from '@nestjs/websockets';
import { Observable, from, map } from 'rxjs';
import { Server, Socket } from 'socket.io';
import { JwtAuthGuard } from '../auth/jwt.auth.guard';
import { WsExceptionFilter } from './filters/ws-exception.filter';

const originCors = process.env.FRONTEND_URL;

if (!originCors) {
    throw new Error('FRONTEND_URL is not set');
}

/**
 * Gateway WebSocket principal do SuperSquad
 * Gerencia conexões em tempo real para chat, notificações e atualizações
 */
@WebSocketGateway({
    cors: {
        origin: originCors,
        credentials: true,
    },
    namespace: 'events',
})
@UseFilters(WsExceptionFilter)
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(EventsGateway.name);
    private connectedClients = new Map<string, Socket>();

    /**
     * Verifica se o servidor está pronto para uso
     */
    private isServerReady(): boolean {
        // O adapter só existe quando há conexões ativas, então verificamos apenas se o servidor e sockets existem
        return !!(this.server && this.server.sockets);
    }

    /**
     * Aguarda o servidor estar pronto (com timeout)
     */
    private async waitForServerReady(timeoutMs: number = 2000): Promise<boolean> {
        const startTime = Date.now();

        while (Date.now() - startTime < timeoutMs) {
            if (this.isServerReady()) {
                return true;
            }
            await new Promise(resolve => setTimeout(resolve, 50));
        }

        return false;
    }

    /**
     * Gerencia novas conexões de clientes
     */
    async handleConnection(client: Socket) {
        try {
            this.logger.log(`Cliente conectado: ${client.id}`);

            // Armazena informações da conexão
            this.connectedClients.set(client.id, client);

            // Emite evento de boas-vindas
            client.emit('connection_established', {
                message: 'Conectado ao SuperSquad WebSocket',
                clientId: client.id,
                timestamp: new Date().toISOString(),
            });

            this.logger.log(`Total de clientes conectados: ${this.connectedClients.size}`);
        } catch (error) {
            this.logger.error(`Erro ao conectar cliente ${client.id}:`, error);
        }
    }

    /**
     * Gerencia desconexões de clientes
     */
    async handleDisconnect(client: Socket) {
        try {
            this.logger.log(`Cliente desconectado: ${client.id}`);
            this.connectedClients.delete(client.id);
            this.logger.log(`Total de clientes conectados: ${this.connectedClients.size}`);
        } catch (error) {
            this.logger.error(`Erro ao desconectar cliente ${client.id}:`, error);
        }
    }

    /**
     * Manipula mensagens de chat em tempo real
     */
    @SubscribeMessage('chat_message')
    @UseGuards(JwtAuthGuard)
    handleChatMessage(
        @MessageBody() data: any,
        @ConnectedSocket() client: Socket,
    ): WsResponse<any> {
        this.logger.log(`Mensagem de chat recebida do cliente ${client.id}:`, data);

        const response = {
            event: 'chat_message_received',
            data: {
                ...data,
                clientId: client.id,
                timestamp: new Date().toISOString(),
                status: 'delivered',
            },
        };

        // Broadcast para todos os clientes conectados exceto o remetente
        client.broadcast.emit('new_chat_message', response.data);

        return response;
    }

    /**
     * Manipula notificações em tempo real
     */
    @SubscribeMessage('notification')
    handleNotification(
        @MessageBody() data: any,
        @ConnectedSocket() client: Socket,
    ): WsResponse<any> {
        this.logger.log(`Notificação recebida do cliente ${client.id}:`, data);

        return {
            event: 'notification_received',
            data: {
                ...data,
                timestamp: new Date().toISOString(),
                processed: true,
            },
        };
    }

    /**
     * Manipula entrada em salas (rooms)
     */
    @SubscribeMessage('join_room')
    handleJoinRoom(
        @MessageBody('room') room: string,
        @ConnectedSocket() client: Socket,
    ): WsResponse<any> {
        this.logger.log(`Cliente ${client.id} entrando na sala: ${room}`);

        client.join(room);

        // Notifica outros membros da sala
        client.to(room).emit('user_joined_room', {
            clientId: client.id,
            room,
            timestamp: new Date().toISOString(),
        });

        return {
            event: 'room_joined',
            data: {
                room,
                clientId: client.id,
                timestamp: new Date().toISOString(),
            },
        };
    }

    /**
     * Manipula saída de salas (rooms)
     */
    @SubscribeMessage('leave_room')
    handleLeaveRoom(
        @MessageBody('room') room: string,
        @ConnectedSocket() client: Socket,
    ): WsResponse<any> {
        this.logger.log(`Cliente ${client.id} saindo da sala: ${room}`);

        client.leave(room);

        // Notifica outros membros da sala
        client.to(room).emit('user_left_room', {
            clientId: client.id,
            room,
            timestamp: new Date().toISOString(),
        });

        return {
            event: 'room_left',
            data: {
                room,
                clientId: client.id,
                timestamp: new Date().toISOString(),
            },
        };
    }

    /**
     * Manipula status de digitação
     */
    @SubscribeMessage('typing_status')
    handleTypingStatus(
        @MessageBody() data: { room: string; isTyping: boolean; userId?: string },
        @ConnectedSocket() client: Socket,
    ): void {
        this.logger.log(`Status de digitação do cliente ${client.id}:`, data);

        // Broadcast status de digitação para outros membros da sala
        client.to(data.room).emit('typing_status_update', {
            clientId: client.id,
            userId: data.userId,
            isTyping: data.isTyping,
            timestamp: new Date().toISOString(),
        });
    }

    /**
     * Exemplo de resposta assíncrona usando Observable
     */
    @SubscribeMessage('bulk_data_request')
    handleBulkDataRequest(
        @MessageBody() data: any,
        @ConnectedSocket() client: Socket,
    ): Observable<WsResponse<any>> {
        this.logger.log(`Requisição de dados em lote do cliente ${client.id}:`, data);

        // Simula processamento de dados em lote
        const bulkData = [
            { id: 1, message: 'Primeiro item' },
            { id: 2, message: 'Segundo item' },
            { id: 3, message: 'Terceiro item' },
        ];

        return from(bulkData).pipe(
            map((item) => ({
                event: 'bulk_data_item',
                data: {
                    ...item,
                    clientId: client.id,
                    timestamp: new Date().toISOString(),
                },
            })),
        );
    }

    /**
     * Emite evento para cliente específico
     */
    emitToClient(clientId: string, event: string, data: any): boolean {
        const client = this.connectedClients.get(clientId);
        if (client) {
            client.emit(event, data);
            return true;
        }
        this.logger.warn(`Cliente ${clientId} não encontrado`);
        return false;
    }

    /**
     * Emite evento para todos os clientes
     */
    broadcastToAll(event: string, data: any): void {
        this.server.emit(event, data);
    }

    /**
     * Emite evento para uma sala específica
     */
    async emitToRoom(room: string, event: string, data: any): Promise<void> {
        console.log(`📡 [EventsGateway] Emitindo evento '${event}' para sala '${room}'`);
        console.log(`📡 [EventsGateway] Dados:`, JSON.stringify(data, null, 2));

        // Verificar se o servidor está disponível
        if (!this.server) {
            console.error('❌ [EventsGateway] Servidor Socket.IO não está disponível');
            return;
        }

        // Verificar se sockets está disponível
        if (!this.server.sockets) {
            console.error('❌ [EventsGateway] Sockets não está disponível');
            return;
        }

        // Verificar quantos clientes estão na sala (só se o adapter estiver disponível)
        try {
            if (this.server.sockets.adapter) {
                const roomClients = this.server.sockets.adapter.rooms?.get(room);
                console.log(`📡 [EventsGateway] Clientes na sala '${room}':`, roomClients?.size || 0);
            } else {
                console.log(`📡 [EventsGateway] Adapter não disponível, emitindo mesmo assim`);
            }
        } catch (error) {
            console.warn('⚠️ [EventsGateway] Não foi possível verificar clientes na sala:', error);
        }

        try {
            this.server.to(room).emit(event, data);
            console.log(`✅ [EventsGateway] Evento '${event}' emitido com sucesso para sala '${room}'`);
        } catch (error) {
            console.error('❌ [EventsGateway] Erro ao emitir evento:', error);
        }
    }

    /**
     * Obtém estatísticas de conexão
     */
    getConnectionStats() {
        return {
            connectedClients: this.connectedClients.size,
            rooms: this.server?.sockets?.adapter?.rooms?.size || 0,
            hasAdapter: !!this.server?.sockets?.adapter,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Método de teste para verificar se o WebSocket está funcionando
     */
    async testWebSocket(room: string, message: string): Promise<boolean> {
        try {
            console.log(`🧪 [EventsGateway] Testando WebSocket para sala: ${room}`);
            await this.emitToRoom(room, 'test_message', { message, timestamp: new Date().toISOString() });
            return true;
        } catch (error) {
            console.error('❌ [EventsGateway] Erro no teste WebSocket:', error);
            return false;
        }
    }
}