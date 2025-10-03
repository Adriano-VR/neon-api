import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined');
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private jwtSecret: string;
  private apiKey: string;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.jwtSecret = this.configService.get<string>('JWT_SECRET')!;
    this.apiKey = this.configService.get<string>('API_KEY')!; // Configure sua API_KEY
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Detectar se é contexto WebSocket ou HTTP
    const isWebSocket = context.getType() === 'ws';

    if (isWebSocket) {
      // Para WebSocket, usar o WsAuthGuard
      return this.handleWebSocketAuth(context);
    } else {
      // Para HTTP, usar a lógica original
      return this.handleHttpAuth(context);
    }
  }

  private async handleWebSocketAuth(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient();
    const authToken = this.extractTokenFromWebSocket(client);

    if (!authToken) {
      throw new UnauthorizedException('Token de autenticação não fornecido');
    }

    try {
      const payload = await this.jwtService.verifyAsync(authToken, {
        secret: this.jwtSecret,
      });

      // Adiciona o payload do usuário ao socket para uso posterior
      client.data.user = {
        id: payload.sub,
        role: payload.role,
        email: payload.email,
        name: payload.name,
        type: 'jwt',
        ...payload,
      };

      return true;
    } catch (error) {
      console.error('❌ JwtAuthGuard - Erro de autenticação WebSocket JWT:', error);
      throw new UnauthorizedException('Token JWT inválido');
    }
  }

  private async handleHttpAuth(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // 1. Primeiro verifica se tem API key
    const apiKey = this.extractApiKey(request);

    if (apiKey) {
      console.log("🔑 API Key:", apiKey);
      // Se tem API key, verifica se é válida
      if (this.isKeyValid(apiKey)) {
        // API key válida - permite acesso sem verificar JWT
        request['user'] = {
          id: 'api-user',
          role: 'api',
          type: 'api-key',
        };
        return true;
      } else {
        // API key inválida - continua para verificação do JWT
        console.log('🔑 API Key inválida, verificando JWT...');
      }
    }

    // 2. Se não tem API key OU API key é inválida, verifica o JWT
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token JWT ou API Key requeridos');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.jwtSecret,
      });

      // O payload do JWT contém sub (ID do usuário), role, etc.
      request['user'] = {
        id: payload.sub,
        role: payload.role,
        email: payload.email,
        name: payload.name,
        type: 'jwt',
        ...payload,
      };

      return true;
    } catch (error) {
      console.error('❌ JwtAuthGuard - Erro de autenticação JWT:', error);
      throw new UnauthorizedException('Token JWT inválido');
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private extractTokenFromWebSocket(client: any): string | undefined {
    // Tenta extrair o token de diferentes fontes no WebSocket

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

    return undefined;
  }

  private extractApiKey(request: Request): string | undefined {
    // Verifica no header X-API-KEY ou no query parameter api_key
    return (
      (request.headers['x-api-key'] as string) ??
      (request.query.api_key as string)
    );
  }

  private isKeyValid(key: string): boolean {
    return key === this.apiKey;
  }
}
