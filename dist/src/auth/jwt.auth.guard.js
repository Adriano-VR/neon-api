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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined');
}
let JwtAuthGuard = class JwtAuthGuard {
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
        this.jwtSecret = this.configService.get('JWT_SECRET');
        this.apiKey = this.configService.get('API_KEY');
    }
    canActivate(context) {
        return __awaiter(this, void 0, void 0, function* () {
            const isWebSocket = context.getType() === 'ws';
            if (isWebSocket) {
                return this.handleWebSocketAuth(context);
            }
            else {
                return this.handleHttpAuth(context);
            }
        });
    }
    handleWebSocketAuth(context) {
        return __awaiter(this, void 0, void 0, function* () {
            const client = context.switchToWs().getClient();
            const authToken = this.extractTokenFromWebSocket(client);
            if (!authToken) {
                throw new common_1.UnauthorizedException('Token de autenticação não fornecido');
            }
            try {
                const payload = yield this.jwtService.verifyAsync(authToken, {
                    secret: this.jwtSecret,
                });
                client.data.user = Object.assign({ id: payload.sub, role: payload.role, email: payload.email, name: payload.name, type: 'jwt' }, payload);
                return true;
            }
            catch (error) {
                console.error('❌ JwtAuthGuard - Erro de autenticação WebSocket JWT:', error);
                throw new common_1.UnauthorizedException('Token JWT inválido');
            }
        });
    }
    handleHttpAuth(context) {
        return __awaiter(this, void 0, void 0, function* () {
            const request = context.switchToHttp().getRequest();
            const apiKey = this.extractApiKey(request);
            if (apiKey) {
                console.log("🔑 API Key:", apiKey);
                if (this.isKeyValid(apiKey)) {
                    request['user'] = {
                        id: 'api-user',
                        role: 'api',
                        type: 'api-key',
                    };
                    return true;
                }
                else {
                    console.log('🔑 API Key inválida, verificando JWT...');
                }
            }
            const token = this.extractTokenFromHeader(request);
            if (!token) {
                throw new common_1.UnauthorizedException('Token JWT ou API Key requeridos');
            }
            try {
                const payload = yield this.jwtService.verifyAsync(token, {
                    secret: this.jwtSecret,
                });
                request['user'] = Object.assign({ id: payload.sub, role: payload.role, email: payload.email, name: payload.name, type: 'jwt' }, payload);
                return true;
            }
            catch (error) {
                console.error('❌ JwtAuthGuard - Erro de autenticação JWT:', error);
                throw new common_1.UnauthorizedException('Token JWT inválido');
            }
        });
    }
    extractTokenFromHeader(request) {
        var _a, _b;
        const [type, token] = (_b = (_a = request.headers.authorization) === null || _a === void 0 ? void 0 : _a.split(' ')) !== null && _b !== void 0 ? _b : [];
        return type === 'Bearer' ? token : undefined;
    }
    extractTokenFromWebSocket(client) {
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
        return undefined;
    }
    extractApiKey(request) {
        var _a;
        return ((_a = request.headers['x-api-key']) !== null && _a !== void 0 ? _a : request.query.api_key);
    }
    isKeyValid(key) {
        return key === this.apiKey;
    }
};
exports.JwtAuthGuard = JwtAuthGuard;
exports.JwtAuthGuard = JwtAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], JwtAuthGuard);
//# sourceMappingURL=jwt.auth.guard.js.map