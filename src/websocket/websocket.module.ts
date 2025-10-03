import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { EventsGateway } from './events.gateway';
import { WebSocketDemoController } from './examples/websocket-demo.controller';
import { WsExceptionFilter } from './filters/ws-exception.filter';
import { WsAuthGuard } from './guards/ws-auth.guard';
import { WebSocketService } from './websocket.service';

/**
 * Módulo WebSocket do SuperSquad
 * Centraliza toda a funcionalidade de comunicação em tempo real
 */
@Module({
    imports: [
        // JwtModule já está configurado globalmente no AppModule
        JwtModule,
    ],
    controllers: [
        WebSocketDemoController,
    ],
    providers: [
        EventsGateway,
        WebSocketService,
        WsExceptionFilter,
        WsAuthGuard,
    ],
    exports: [
        EventsGateway,
        WebSocketService,
    ],
})
export class WebSocketModule { }