import { Injectable, Logger } from '@nestjs/common';
import { EventsGateway } from './events.gateway';

/**
 * Serviço WebSocket para uso em outros módulos
 * Fornece interface para emitir eventos WebSocket de qualquer lugar da aplicação
 */
@Injectable()
export class WebSocketService {
    private readonly logger = new Logger(WebSocketService.name);

    constructor(private eventsGateway: EventsGateway) { }

    /**
     * Emite notificação para cliente específico
     */
    async notifyClient(clientId: string, type: string, data: any): Promise<boolean> {
        try {
            const success = this.eventsGateway.emitToClient(clientId, 'notification', {
                type,
                data,
                timestamp: new Date().toISOString(),
            });

            if (success) {
                this.logger.log(`Notificação enviada para cliente ${clientId}: ${type}`);
            } else {
                this.logger.warn(`Falha ao enviar notificação para cliente ${clientId}: ${type}`);
            }

            return success;
        } catch (error) {
            this.logger.error(`Erro ao notificar cliente ${clientId}:`, error);
            return false;
        }
    }

    /**
     * Emite notificação para todos os clientes
     */
    async notifyAll(type: string, data: any): Promise<void> {
        try {
            this.eventsGateway.broadcastToAll('notification', {
                type,
                data,
                timestamp: new Date().toISOString(),
            });

            this.logger.log(`Notificação broadcast enviada: ${type}`);
        } catch (error) {
            this.logger.error(`Erro ao fazer broadcast da notificação:`, error);
        }
    }

    /**
     * Emite notificação para sala específica
     */
    async notifyRoom(room: string, type: string, data: any): Promise<void> {
        try {
            this.eventsGateway.emitToRoom(room, 'notification', {
                type,
                data,
                timestamp: new Date().toISOString(),
            });

            this.logger.log(`Notificação enviada para sala ${room}: ${type}`);
        } catch (error) {
            this.logger.error(`Erro ao notificar sala ${room}:`, error);
        }
    }

    /**
     * Emite atualização de chat
     */
    async emitChatUpdate(room: string, message: any): Promise<void> {
        try {
            this.eventsGateway.emitToRoom(room, 'chat_update', {
                message,
                timestamp: new Date().toISOString(),
            });

            this.logger.log(`Atualização de chat enviada para sala ${room}`);
        } catch (error) {
            this.logger.error(`Erro ao emitir atualização de chat:`, error);
        }
    }

    /**
     * Emite atualização de status de agente
     */
    async emitAgentStatusUpdate(agentId: string, status: string, data?: any): Promise<void> {
        try {
            this.eventsGateway.broadcastToAll('agent_status_update', {
                agentId,
                status,
                data,
                timestamp: new Date().toISOString(),
            });

            this.logger.log(`Status do agente ${agentId} atualizado: ${status}`);
        } catch (error) {
            this.logger.error(`Erro ao atualizar status do agente:`, error);
        }
    }

    /**
     * Emite atualização de task
     */
    async emitTaskUpdate(taskId: string, status: string, data?: any): Promise<void> {
        try {
            this.eventsGateway.broadcastToAll('task_update', {
                taskId,
                status,
                data,
                timestamp: new Date().toISOString(),
            });

            this.logger.log(`Task ${taskId} atualizada: ${status}`);
        } catch (error) {
            this.logger.error(`Erro ao atualizar task:`, error);
        }
    }

    /**
     * Emite atualização de thread
     */
    async emitThreadUpdate(threadId: string, type: string, data: any): Promise<void> {
        try {
            const roomName = `thread_${threadId}`;
            const eventData = {
                threadId,
                type,
                data,
                timestamp: new Date().toISOString(),
            };

            console.log(`📡 [WebSocketService] Emitindo evento para sala: ${roomName}`);
            console.log(`📡 [WebSocketService] Dados do evento:`, JSON.stringify(eventData, null, 2));

            // Emite para a sala específica da thread
            await this.eventsGateway.emitToRoom(roomName, 'thread_update', eventData);

            this.logger.log(`Thread ${threadId} atualizada: ${type}`);
        } catch (error) {
            this.logger.error(`Erro ao atualizar thread:`, error);
        }
    }

    /**
     * Obtém estatísticas das conexões WebSocket
     */
    getConnectionStats() {
        return this.eventsGateway.getConnectionStats();
    }

    /**
     * Emite evento personalizado
     */
    async emitCustomEvent(
        target: 'all' | 'client' | 'room',
        targetId: string | null,
        event: string,
        data: any,
    ): Promise<boolean> {
        try {
            switch (target) {
                case 'all':
                    this.eventsGateway.broadcastToAll(event, data);
                    break;
                case 'client':
                    if (!targetId) return false;
                    return this.eventsGateway.emitToClient(targetId, event, data);
                case 'room':
                    if (!targetId) return false;
                    this.eventsGateway.emitToRoom(targetId, event, data);
                    break;
                default:
                    return false;
            }

            this.logger.log(`Evento customizado ${event} enviado para ${target}: ${targetId || 'todos'}`);
            return true;
        } catch (error) {
            this.logger.error(`Erro ao emitir evento customizado:`, error);
            return false;
        }
    }
}