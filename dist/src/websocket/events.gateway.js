"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var EventsGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsGateway = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const rxjs_1 = require("rxjs");
const socket_io_1 = require("socket.io");
const jwt_auth_guard_1 = require("../auth/jwt.auth.guard");
const ws_exception_filter_1 = require("./filters/ws-exception.filter");
const originCors = process.env.FRONTEND_URL;
if (!originCors) {
    throw new Error('FRONTEND_URL is not set');
}
let EventsGateway = EventsGateway_1 = class EventsGateway {
    constructor() {
        this.logger = new common_1.Logger(EventsGateway_1.name);
        this.connectedClients = new Map();
    }
    isServerReady() {
        return !!(this.server && this.server.sockets);
    }
    waitForServerReady() {
        return __awaiter(this, arguments, void 0, function* (timeoutMs = 2000) {
            const startTime = Date.now();
            while (Date.now() - startTime < timeoutMs) {
                if (this.isServerReady()) {
                    return true;
                }
                yield new Promise(resolve => setTimeout(resolve, 50));
            }
            return false;
        });
    }
    handleConnection(client) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Cliente conectado: ${client.id}`);
                this.connectedClients.set(client.id, client);
                client.emit('connection_established', {
                    message: 'Conectado ao SuperSquad WebSocket',
                    clientId: client.id,
                    timestamp: new Date().toISOString(),
                });
                this.logger.log(`Total de clientes conectados: ${this.connectedClients.size}`);
            }
            catch (error) {
                this.logger.error(`Erro ao conectar cliente ${client.id}:`, error);
            }
        });
    }
    handleDisconnect(client) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Cliente desconectado: ${client.id}`);
                this.connectedClients.delete(client.id);
                this.logger.log(`Total de clientes conectados: ${this.connectedClients.size}`);
            }
            catch (error) {
                this.logger.error(`Erro ao desconectar cliente ${client.id}:`, error);
            }
        });
    }
    handleChatMessage(data, client) {
        this.logger.log(`Mensagem de chat recebida do cliente ${client.id}:`, data);
        const response = {
            event: 'chat_message_received',
            data: Object.assign(Object.assign({}, data), { clientId: client.id, timestamp: new Date().toISOString(), status: 'delivered' }),
        };
        client.broadcast.emit('new_chat_message', response.data);
        return response;
    }
    handleNotification(data, client) {
        this.logger.log(`Notificação recebida do cliente ${client.id}:`, data);
        return {
            event: 'notification_received',
            data: Object.assign(Object.assign({}, data), { timestamp: new Date().toISOString(), processed: true }),
        };
    }
    handleJoinRoom(room, client) {
        this.logger.log(`Cliente ${client.id} entrando na sala: ${room}`);
        client.join(room);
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
    handleLeaveRoom(room, client) {
        this.logger.log(`Cliente ${client.id} saindo da sala: ${room}`);
        client.leave(room);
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
    handleTypingStatus(data, client) {
        this.logger.log(`Status de digitação do cliente ${client.id}:`, data);
        client.to(data.room).emit('typing_status_update', {
            clientId: client.id,
            userId: data.userId,
            isTyping: data.isTyping,
            timestamp: new Date().toISOString(),
        });
    }
    handleBulkDataRequest(data, client) {
        this.logger.log(`Requisição de dados em lote do cliente ${client.id}:`, data);
        const bulkData = [
            { id: 1, message: 'Primeiro item' },
            { id: 2, message: 'Segundo item' },
            { id: 3, message: 'Terceiro item' },
        ];
        return (0, rxjs_1.from)(bulkData).pipe((0, rxjs_1.map)((item) => ({
            event: 'bulk_data_item',
            data: Object.assign(Object.assign({}, item), { clientId: client.id, timestamp: new Date().toISOString() }),
        })));
    }
    emitToClient(clientId, event, data) {
        const client = this.connectedClients.get(clientId);
        if (client) {
            client.emit(event, data);
            return true;
        }
        this.logger.warn(`Cliente ${clientId} não encontrado`);
        return false;
    }
    broadcastToAll(event, data) {
        this.server.emit(event, data);
    }
    emitToRoom(room, event, data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log(`📡 [EventsGateway] Emitindo evento '${event}' para sala '${room}'`);
            console.log(`📡 [EventsGateway] Dados:`, JSON.stringify(data, null, 2));
            if (!this.server) {
                console.error('❌ [EventsGateway] Servidor Socket.IO não está disponível');
                return;
            }
            if (!this.server.sockets) {
                console.error('❌ [EventsGateway] Sockets não está disponível');
                return;
            }
            try {
                if (this.server.sockets.adapter) {
                    const roomClients = (_a = this.server.sockets.adapter.rooms) === null || _a === void 0 ? void 0 : _a.get(room);
                    console.log(`📡 [EventsGateway] Clientes na sala '${room}':`, (roomClients === null || roomClients === void 0 ? void 0 : roomClients.size) || 0);
                }
                else {
                    console.log(`📡 [EventsGateway] Adapter não disponível, emitindo mesmo assim`);
                }
            }
            catch (error) {
                console.warn('⚠️ [EventsGateway] Não foi possível verificar clientes na sala:', error);
            }
            try {
                this.server.to(room).emit(event, data);
                console.log(`✅ [EventsGateway] Evento '${event}' emitido com sucesso para sala '${room}'`);
            }
            catch (error) {
                console.error('❌ [EventsGateway] Erro ao emitir evento:', error);
            }
        });
    }
    getConnectionStats() {
        var _a, _b, _c, _d, _e, _f;
        return {
            connectedClients: this.connectedClients.size,
            rooms: ((_d = (_c = (_b = (_a = this.server) === null || _a === void 0 ? void 0 : _a.sockets) === null || _b === void 0 ? void 0 : _b.adapter) === null || _c === void 0 ? void 0 : _c.rooms) === null || _d === void 0 ? void 0 : _d.size) || 0,
            hasAdapter: !!((_f = (_e = this.server) === null || _e === void 0 ? void 0 : _e.sockets) === null || _f === void 0 ? void 0 : _f.adapter),
            timestamp: new Date().toISOString(),
        };
    }
    testWebSocket(room, message) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log(`🧪 [EventsGateway] Testando WebSocket para sala: ${room}`);
                yield this.emitToRoom(room, 'test_message', { message, timestamp: new Date().toISOString() });
                return true;
            }
            catch (error) {
                console.error('❌ [EventsGateway] Erro no teste WebSocket:', error);
                return false;
            }
        });
    }
};
exports.EventsGateway = EventsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], EventsGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('chat_message'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Object)
], EventsGateway.prototype, "handleChatMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('notification'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Object)
], EventsGateway.prototype, "handleNotification", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('join_room'),
    __param(0, (0, websockets_1.MessageBody)('room')),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, socket_io_1.Socket]),
    __metadata("design:returntype", Object)
], EventsGateway.prototype, "handleJoinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leave_room'),
    __param(0, (0, websockets_1.MessageBody)('room')),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, socket_io_1.Socket]),
    __metadata("design:returntype", Object)
], EventsGateway.prototype, "handleLeaveRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing_status'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], EventsGateway.prototype, "handleTypingStatus", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('bulk_data_request'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", rxjs_1.Observable)
], EventsGateway.prototype, "handleBulkDataRequest", null);
exports.EventsGateway = EventsGateway = EventsGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: originCors,
            credentials: true,
        },
        namespace: 'events',
    }),
    (0, common_1.UseFilters)(ws_exception_filter_1.WsExceptionFilter)
], EventsGateway);
//# sourceMappingURL=events.gateway.js.map