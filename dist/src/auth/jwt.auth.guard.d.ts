import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
export declare class JwtAuthGuard implements CanActivate {
    private readonly jwtService;
    private readonly configService;
    private jwtSecret;
    private apiKey;
    constructor(jwtService: JwtService, configService: ConfigService);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private handleWebSocketAuth;
    private handleHttpAuth;
    private extractTokenFromHeader;
    private extractTokenFromWebSocket;
    private extractApiKey;
    private isKeyValid;
}
