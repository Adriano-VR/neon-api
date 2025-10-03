import { ArgumentsHost, Catch, Logger } from '@nestjs/common';
import { BaseWsExceptionFilter, WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

/**
 * Filtro de exceções personalizado para WebSockets
 * Estende BaseWsExceptionFilter para adicionar logging e tratamento customizado
 */
@Catch()
export class WsExceptionFilter extends BaseWsExceptionFilter {
    private readonly logger = new Logger(WsExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const client = host.switchToWs().getClient<Socket>();
        const data = host.switchToWs().getData();

        this.logger.error('WebSocket Exception:', {
            clientId: client.id,
            data,
            exception: exception instanceof Error ? exception.message : exception,
            stack: exception instanceof Error ? exception.stack : undefined,
        });

        // Se for uma WsException, emite diretamente para o cliente
        if (exception instanceof WsException) {
            const error = exception.getError();
            client.emit('error', {
                status: 'error',
                message: typeof error === 'string' ? error : error,
                timestamp: new Date().toISOString(),
            });
        } else {
            // Para outros tipos de erro, emite uma mensagem genérica
            client.emit('error', {
                status: 'error',
                message: 'Erro interno do servidor',
                timestamp: new Date().toISOString(),
            });
        }

        // Chama o filtro base para comportamento padrão
        super.catch(exception, host);
    }
}