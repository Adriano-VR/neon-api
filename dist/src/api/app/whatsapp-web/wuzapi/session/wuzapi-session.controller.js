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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiSessionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wuzapi_session_service_1 = require("./wuzapi-session.service");
let WuzapiSessionController = class WuzapiSessionController {
    constructor(wuzapiSessionService) {
        this.wuzapiSessionService = wuzapiSessionService;
    }
    connect(userToken, connectDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('userToken', userToken);
            return this.wuzapiSessionService.connect(userToken, connectDto);
        });
    }
    disconnect(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.disconnect(userToken);
        });
    }
    logout(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.logout(userToken);
        });
    }
    getStatus(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.getStatus(userToken);
        });
    }
    getPairPhone(userToken, pairPhoneDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.getPairPhone(userToken, pairPhoneDto);
        });
    }
    getQrCode(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.getQrCode(userToken);
        });
    }
    setProxy(userToken, proxyDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.setProxy(userToken, proxyDto);
        });
    }
    setS3Config(userToken, s3ConfigDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.setS3Config(userToken, s3ConfigDto);
        });
    }
    getS3Config(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.getS3Config(userToken);
        });
    }
    deleteS3Config(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.deleteS3Config(userToken);
        });
    }
    testS3Connection(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiSessionService.testS3Connection(userToken);
        });
    }
};
exports.WuzapiSessionController = WuzapiSessionController;
__decorate([
    (0, common_1.Post)('connect'),
    (0, swagger_1.ApiOperation)({
        summary: 'Conecta ao WhatsApp',
        description: 'Inicia conexão com os servidores do WhatsApp. Se não há sessão anterior, gera QR code.'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Conectado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "connect", null);
__decorate([
    (0, common_1.Post)('disconnect'),
    (0, swagger_1.ApiOperation)({
        summary: 'Desconecta do WhatsApp',
        description: 'Fecha conexão com os servidores do WhatsApp. A sessão não é terminada.'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Desconectado com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "disconnect", null);
__decorate([
    (0, common_1.Post)('logout'),
    (0, swagger_1.ApiOperation)({
        summary: 'Faz logout do WhatsApp',
        description: 'Fecha conexão e termina a sessão. Próxima conexão precisará de QR code.'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Logout realizado com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('status'),
    (0, swagger_1.ApiOperation)({
        summary: 'Status da sessão',
        description: 'Obtém status da conexão e sessão do WhatsApp'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Status obtido com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Post)('pairphone'),
    (0, swagger_1.ApiOperation)({
        summary: 'Código de pareamento por telefone',
        description: 'Obtém código para pareamento por número de telefone em vez de QR code'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Código de pareamento obtido com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "getPairPhone", null);
__decorate([
    (0, common_1.Get)('qr'),
    (0, swagger_1.ApiOperation)({
        summary: 'QR Code para escaneamento',
        description: 'Obtém QR code se o usuário está conectado mas não logado'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'QR Code obtido com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "getQrCode", null);
__decorate([
    (0, common_1.Post)('proxy'),
    (0, swagger_1.ApiOperation)({
        summary: 'Configura proxy',
        description: 'Define ou desabilita configuração de proxy para o usuário'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Proxy configurado com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "setProxy", null);
__decorate([
    (0, common_1.Post)('s3/config'),
    (0, swagger_1.ApiOperation)({
        summary: 'Configura S3',
        description: 'Configura armazenamento S3 para arquivos de mídia do usuário'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Configuração S3 salva com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "setS3Config", null);
__decorate([
    (0, common_1.Get)('s3/config'),
    (0, swagger_1.ApiOperation)({
        summary: 'Obtém configuração S3',
        description: 'Retorna configuração S3 atual do usuário'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Configuração S3 obtida com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "getS3Config", null);
__decorate([
    (0, common_1.Delete)('s3/config'),
    (0, swagger_1.ApiOperation)({
        summary: 'Remove configuração S3',
        description: 'Remove configuração S3 e reverte para entrega base64 padrão'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Configuração S3 removida com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "deleteS3Config", null);
__decorate([
    (0, common_1.Post)('s3/test'),
    (0, swagger_1.ApiOperation)({
        summary: 'Testa conexão S3',
        description: 'Testa conexão S3 usando configuração atual'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Teste de conexão S3 realizado com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiSessionController.prototype, "testS3Connection", null);
exports.WuzapiSessionController = WuzapiSessionController = __decorate([
    (0, swagger_1.ApiTags)('WuzAPI Session'),
    (0, common_1.Controller)('wuzapi/session'),
    __metadata("design:paramtypes", [wuzapi_session_service_1.WuzapiSessionService])
], WuzapiSessionController);
//# sourceMappingURL=wuzapi-session.controller.js.map