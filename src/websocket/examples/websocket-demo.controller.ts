import { Body, Controller, Get, Logger, Param, Post } from '@nestjs/common';
import {
    ChatMessage,
    CustomEventPayload,
    NotificationData
} from '../types/websocket.types';
import { WebSocketService } from '../websocket.service';

/**
 * Controller de demonstração para mostrar como usar o WebSocketService
 * em outros módulos da aplicação
 */
@Controller('websocket-demo')
export class WebSocketDemoController {
    private readonly logger = new Logger(WebSocketDemoController.name);

    constructor(private readonly webSocketService: WebSocketService) { }

    /**
     * Exemplo: Enviar notificação para cliente específico
     */
    @Post('notify-client')
    async notifyClient(@Body() body: { clientId: string; notification: NotificationData }) {
        try {
            const success = await this.webSocketService.notifyClient(
                body.clientId,
                'system_notification',
                body.notification
            );

            return {
                success,
                message: success
                    ? 'Notificação enviada com sucesso'
                    : 'Cliente não encontrado ou erro ao enviar'
            };
        } catch (error) {
            this.logger.error('Erro ao notificar cliente:', error);
            return {
                success: false,
                message: 'Erro interno ao enviar notificação'
            };
        }
    }

    /**
     * Teste: Emitir evento para uma sala específica
     */
    @Post('test-room/:room')
    async testRoom(@Param('room') room: string, @Body() body: { message: string }) {
        try {
            await this.webSocketService.emitThreadUpdate(room, 'test_message', {
                message: body.message,
                timestamp: new Date().toISOString(),
            });

            return {
                success: true,
                message: `Evento de teste enviado para sala ${room}`,
                room,
                data: body
            };
        } catch (error) {
            this.logger.error('Erro ao testar sala:', error);
            return {
                success: false,
                message: 'Erro interno ao testar sala',
                error: error.message
            };
        }
    }

    /**
     * Exemplo: Broadcast de notificação para todos
     */
    @Post('notify-all')
    async notifyAll(@Body() notification: NotificationData) {
        try {
            await this.webSocketService.notifyAll('system_announcement', notification);

            return {
                success: true,
                message: 'Notificação enviada para todos os clientes conectados'
            };
        } catch (error) {
            this.logger.error('Erro ao fazer broadcast:', error);
            return {
                success: false,
                message: 'Erro interno ao fazer broadcast'
            };
        }
    }

    /**
     * Exemplo: Notificar sala específica
     */
    @Post('notify-room')
    async notifyRoom(@Body() body: { room: string; notification: NotificationData }) {
        try {
            await this.webSocketService.notifyRoom(
                body.room,
                'room_notification',
                body.notification
            );

            return {
                success: true,
                message: `Notificação enviada para sala ${body.room}`
            };
        } catch (error) {
            this.logger.error('Erro ao notificar sala:', error);
            return {
                success: false,
                message: 'Erro interno ao notificar sala'
            };
        }
    }

    /**
     * Exemplo: Simular atualização de chat
     */
    @Post('chat-update')
    async simulateChatUpdate(@Body() body: { room: string; message: ChatMessage }) {
        try {
            await this.webSocketService.emitChatUpdate(body.room, body.message);

            return {
                success: true,
                message: `Atualização de chat enviada para sala ${body.room}`
            };
        } catch (error) {
            this.logger.error('Erro ao simular atualização de chat:', error);
            return {
                success: false,
                message: 'Erro interno ao simular atualização de chat'
            };
        }
    }

    /**
     * Exemplo: Atualizar status de agente
     */
    @Post('agent-status/:agentId')
    async updateAgentStatus(
        @Param('agentId') agentId: string,
        @Body() body: { status: string; data?: any }
    ) {
        try {
            await this.webSocketService.emitAgentStatusUpdate(
                agentId,
                body.status,
                body.data
            );

            return {
                success: true,
                message: `Status do agente ${agentId} atualizado para ${body.status}`
            };
        } catch (error) {
            this.logger.error('Erro ao atualizar status do agente:', error);
            return {
                success: false,
                message: 'Erro interno ao atualizar status do agente'
            };
        }
    }

    /**
     * Exemplo: Atualizar task
     */
    @Post('task-update/:taskId')
    async updateTask(
        @Param('taskId') taskId: string,
        @Body() body: { status: string; data?: any }
    ) {
        try {
            await this.webSocketService.emitTaskUpdate(taskId, body.status, body.data);

            return {
                success: true,
                message: `Task ${taskId} atualizada para status ${body.status}`
            };
        } catch (error) {
            this.logger.error('Erro ao atualizar task:', error);
            return {
                success: false,
                message: 'Erro interno ao atualizar task'
            };
        }
    }

    /**
     * Exemplo: Atualizar thread
     */
    @Post('thread-update/:threadId')
    async updateThread(
        @Param('threadId') threadId: string,
        @Body() body: { type: string; data: any }
    ) {
        try {
            await this.webSocketService.emitThreadUpdate(threadId, body.type, body.data);

            return {
                success: true,
                message: `Thread ${threadId} atualizada - tipo: ${body.type}`
            };
        } catch (error) {
            this.logger.error('Erro ao atualizar thread:', error);
            return {
                success: false,
                message: 'Erro interno ao atualizar thread'
            };
        }
    }

    /**
     * Exemplo: Evento customizado
     */
    @Post('custom-event')
    async emitCustomEvent(@Body() payload: CustomEventPayload) {
        try {
            const success = await this.webSocketService.emitCustomEvent(
                payload.target,
                payload.targetId || null,
                payload.event,
                payload.data
            );

            return {
                success,
                message: success
                    ? 'Evento customizado enviado com sucesso'
                    : 'Erro ao enviar evento customizado'
            };
        } catch (error) {
            this.logger.error('Erro ao emitir evento customizado:', error);
            return {
                success: false,
                message: 'Erro interno ao emitir evento customizado'
            };
        }
    }

    /**
     * Obter estatísticas das conexões WebSocket
     */
    @Get('stats')
    getStats() {
        try {
            const stats = this.webSocketService.getConnectionStats();

            return {
                success: true,
                data: stats
            };
        } catch (error) {
            this.logger.error('Erro ao obter estatísticas:', error);
            return {
                success: false,
                message: 'Erro interno ao obter estatísticas'
            };
        }
    }
}