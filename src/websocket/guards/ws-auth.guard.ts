import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

/**
 * Guard de autenticação para WebSockets
 * Verifica tokens JWT em conexões WebSocket
 */
@Injectable()
export class WsAuthGuard implements CanActivate {
    private readonly logger = new Logger(WsAuthGuard.name);

    constructor(private jwtService: JwtService) { }

    canActivate(context: ExecutionContext): boolean {
        try {
            const client: Socket = context.switchToWs().getClient<Socket>();
            const authToken = this.extractTokenFromClient(client);

            if (!authToken) {
                throw new WsException('Token de autenticação não fornecido');
            }

            const payload = this.jwtService.verify(authToken);

            // Adiciona o payload do usuário ao socket para uso posterior
            client.data.user = payload;

            this.logger.log(`Usuário autenticado via WebSocket: ${payload.sub || payload.userId}`);

            return true;
        } catch (error) {
            this.logger.error('Erro na autenticação WebSocket:', error);
            throw new WsException('Token de autenticação inválido');
        }
    }

    private extractTokenFromClient(client: Socket): string | null {
        // Tenta extrair o token de diferentes fontes

        // 1. Do handshake auth
        const handshakeAuth = client.handshake.auth?.token;
        if (handshakeAuth) {
            return handshakeAuth;
        }

        // 2. Dos headers de autorização
        const authHeader = client.handshake.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }

        // 3. Dos query parameters
        const queryToken = client.handshake.query?.token;
        if (typeof queryToken === 'string') {
            return queryToken;
        }

        return null;
    }
}