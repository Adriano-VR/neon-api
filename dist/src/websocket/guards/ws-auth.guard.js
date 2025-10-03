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
var WsAuthGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WsAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const websockets_1 = require("@nestjs/websockets");
let WsAuthGuard = WsAuthGuard_1 = class WsAuthGuard {
    constructor(jwtService) {
        this.jwtService = jwtService;
        this.logger = new common_1.Logger(WsAuthGuard_1.name);
    }
    canActivate(context) {
        try {
            const client = context.switchToWs().getClient();
            const authToken = this.extractTokenFromClient(client);
            if (!authToken) {
                throw new websockets_1.WsException('Token de autenticação não fornecido');
            }
            const payload = this.jwtService.verify(authToken);
            client.data.user = payload;
            this.logger.log(`Usuário autenticado via WebSocket: ${payload.sub || payload.userId}`);
            return true;
        }
        catch (error) {
            this.logger.error('Erro na autenticação WebSocket:', error);
            throw new websockets_1.WsException('Token de autenticação inválido');
        }
    }
    extractTokenFromClient(client) {
        var _a, _b;
        const handshakeAuth = (_a = client.handshake.auth) === null || _a === void 0 ? void 0 : _a.token;
        if (handshakeAuth) {
            return handshakeAuth;
        }
        const authHeader = client.handshake.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }
        const queryToken = (_b = client.handshake.query) === null || _b === void 0 ? void 0 : _b.token;
        if (typeof queryToken === 'string') {
            return queryToken;
        }
        return null;
    }
};
exports.WsAuthGuard = WsAuthGuard;
exports.WsAuthGuard = WsAuthGuard = WsAuthGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], WsAuthGuard);
//# sourceMappingURL=ws-auth.guard.js.map