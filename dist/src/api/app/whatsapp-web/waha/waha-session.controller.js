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
exports.WahaSessionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../../../auth/jwt.auth.guard");
const waha_session_service_1 = require("./waha-session.service");
let WahaSessionController = class WahaSessionController {
    constructor(wahaSessionService) {
        this.wahaSessionService = wahaSessionService;
    }
    listSessions() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: listSessions chamado');
            const result = yield this.wahaSessionService.listSessions();
            console.log('✅ Controller: listSessions retornou:', result.length, 'sessões');
            return result;
        });
    }
    getSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getSession chamado para:', sessionId);
            const result = yield this.wahaSessionService.getSession(sessionId);
            console.log('✅ Controller: getSession retornou:', result);
            return result;
        });
    }
    createSession(body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: createSession chamado');
            console.log('🔄 Body:', body);
            if (!((_a = body.name) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Nome da sessão é obrigatório');
            }
            const result = yield this.wahaSessionService.createSession(body.name, body.config);
            console.log('✅ Controller: createSession retornou:', result);
            return result;
        });
    }
    updateSession(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: updateSession chamado para:', sessionId);
            console.log('🔄 Config:', body.config);
            const result = yield this.wahaSessionService.updateSession(sessionId, body.config);
            console.log('✅ Controller: updateSession retornou:', result);
            return result;
        });
    }
    deleteSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: deleteSession chamado para:', sessionId);
            const result = yield this.wahaSessionService.deleteSession(sessionId);
            console.log('✅ Controller: deleteSession retornou:', result);
            return result;
        });
    }
    startSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: startSession chamado para:', sessionId);
            const result = yield this.wahaSessionService.startSession(sessionId);
            console.log('✅ Controller: startSession retornou:', result);
            return result;
        });
    }
    stopSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: stopSession chamado para:', sessionId);
            const result = yield this.wahaSessionService.stopSession(sessionId);
            console.log('✅ Controller: stopSession retornou:', result);
            return result;
        });
    }
    restartSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: restartSession chamado para:', sessionId);
            const result = yield this.wahaSessionService.restartSession(sessionId);
            console.log('✅ Controller: restartSession retornou:', result);
            return result;
        });
    }
    logoutSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: logoutSession chamado para:', sessionId);
            const result = yield this.wahaSessionService.logoutSession(sessionId);
            console.log('✅ Controller: logoutSession retornou:', result);
            return result;
        });
    }
    getScreenshot(sessionId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, format = 'binary') {
            console.log('🔄 Controller: getScreenshot chamado para:', sessionId);
            console.log('🔄 Format:', format);
            const result = yield this.wahaSessionService.getScreenshot(sessionId, format);
            console.log('✅ Controller: getScreenshot retornou');
            return result;
        });
    }
    getMe(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getMe chamado para:', sessionId);
            const result = yield this.wahaSessionService.getMe(sessionId);
            console.log('✅ Controller: getMe retornou:', result);
            return result;
        });
    }
    getQRCode(sessionId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, format = 'binary') {
            console.log('🔄 Controller: getQRCode chamado para:', sessionId);
            console.log('🔄 Format:', format);
            const result = yield this.wahaSessionService.getQRCode(sessionId, format);
            console.log('✅ Controller: getQRCode retornou');
            return result;
        });
    }
    requestPairingCode(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: requestPairingCode chamado para:', sessionId);
            console.log('🔄 PhoneNumber:', body.phoneNumber);
            if (!((_a = body.phoneNumber) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Número de telefone é obrigatório');
            }
            const result = yield this.wahaSessionService.requestPairingCode(sessionId, body.phoneNumber);
            console.log('✅ Controller: requestPairingCode retornou:', result);
            return result;
        });
    }
};
exports.WahaSessionController = WahaSessionController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todas as sessões do WAHA' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de sessões',
        schema: {
            example: [
                {
                    id: 'session_01k3m33bnc4yenyj4hkat0ks44',
                    name: 'default',
                    status: 'WORKING',
                    engine: 'WEBJS',
                    createdAt: '2024-01-01T00:00:00.000Z',
                    updatedAt: '2024-01-01T00:00:00.000Z',
                },
            ],
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "listSessions", null);
__decorate([
    (0, common_1.Get)(':sessionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter detalhes de uma sessão específica' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Detalhes da sessão',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "getSession", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Criar nova sessão' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Sessão criada com sucesso',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "createSession", null);
__decorate([
    (0, common_1.Post)(':sessionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar configuração de uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessão atualizada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "updateSession", null);
__decorate([
    (0, common_1.Delete)(':sessionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Deletar uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessão deletada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "deleteSession", null);
__decorate([
    (0, common_1.Post)(':sessionId/start'),
    (0, swagger_1.ApiOperation)({ summary: 'Iniciar uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessão iniciada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "startSession", null);
__decorate([
    (0, common_1.Post)(':sessionId/stop'),
    (0, swagger_1.ApiOperation)({ summary: 'Parar uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessão parada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "stopSession", null);
__decorate([
    (0, common_1.Post)(':sessionId/restart'),
    (0, swagger_1.ApiOperation)({ summary: 'Reiniciar uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessão reiniciada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "restartSession", null);
__decorate([
    (0, common_1.Post)(':sessionId/logout'),
    (0, swagger_1.ApiOperation)({ summary: 'Fazer logout de uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Logout realizado com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "logoutSession", null);
__decorate([
    (0, common_1.Get)(':sessionId/screenshot'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter screenshot da sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'format',
        description: 'Formato da imagem (binary ou base64)',
        required: false,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Screenshot da sessão',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "getScreenshot", null);
__decorate([
    (0, common_1.Get)(':sessionId/me'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter informações do perfil da sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Informações do perfil',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "getMe", null);
__decorate([
    (0, common_1.Get)(':sessionId/qr'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter QR Code da sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'format',
        description: 'Formato do QR Code (binary, base64, raw)',
        required: false,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'QR Code da sessão',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "getQRCode", null);
__decorate([
    (0, common_1.Post)(':sessionId/auth/request-code'),
    (0, swagger_1.ApiOperation)({ summary: 'Solicitar código de pareamento' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Código de pareamento gerado',
        schema: {
            example: {
                code: 'ABCD-ABCD',
            },
        },
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaSessionController.prototype, "requestPairingCode", null);
exports.WahaSessionController = WahaSessionController = __decorate([
    (0, swagger_1.ApiTags)('WAHA Sessions'),
    (0, common_1.Controller)('waha/sessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('api-key'),
    __metadata("design:paramtypes", [waha_session_service_1.WahaSessionService])
], WahaSessionController);
//# sourceMappingURL=waha-session.controller.js.map