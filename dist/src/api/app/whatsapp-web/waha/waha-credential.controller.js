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
exports.WahaIntegrationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../../../auth/jwt.auth.guard");
const current_user_decorator_1 = require("../../../../common/decorators/current-user.decorator");
const waha_credential_service_1 = require("./waha-credential.service");
let WahaIntegrationController = class WahaIntegrationController {
    constructor(wahaIntegrationService) {
        this.wahaIntegrationService = wahaIntegrationService;
    }
    getAllSessions(user, credentialId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getAllSessions chamado para credentialId:', credentialId);
            console.log('🔄 User ID:', user === null || user === void 0 ? void 0 : user.id);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            const result = yield this.wahaIntegrationService.getAllSessions(credentialId, user === null || user === void 0 ? void 0 : user.id);
            console.log('✅ Controller: getAllSessions retornou:', result);
            return result;
        });
    }
    createSession(user, credentialId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: createSession chamado');
            console.log('🔄 User ID:', user === null || user === void 0 ? void 0 : user.id);
            console.log('🔄 IntegrationId:', credentialId);
            console.log('🔄 Body:', body);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            if (!((_a = body.name) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Nome da sessão é obrigatório');
            }
            const result = yield this.wahaIntegrationService.createSession(credentialId, body.name.trim(), user === null || user === void 0 ? void 0 : user.id);
            console.log('✅ Controller: createSession retornou:', result);
            return result;
        });
    }
    getSessionDetails(user, sessionId, credentialId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getSessionDetails chamado');
            console.log('🔄 SessionId:', sessionId);
            console.log('🔄 IntegrationId:', credentialId);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            const sessions = yield this.wahaIntegrationService.getAllSessions(credentialId, user === null || user === void 0 ? void 0 : user.id);
            throw new common_1.BadRequestException('Modelo WhatsAppSession foi removido - funcionalidade não disponível');
        });
    }
    deleteSession(user, sessionId, credentialId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: deleteSession chamado');
            console.log('🔄 SessionId:', sessionId);
            console.log('🔄 IntegrationId:', credentialId);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            const result = yield this.wahaIntegrationService.deleteSession(sessionId, credentialId, user === null || user === void 0 ? void 0 : user.id);
            console.log('✅ Controller: deleteSession retornou:', result);
            return result;
        });
    }
    setSessionActive(user, sessionId, credentialId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: setSessionActive chamado');
            console.log('🔄 SessionId:', sessionId);
            console.log('🔄 IntegrationId:', credentialId);
            console.log('🔄 isActive:', body.isActive);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            if (typeof body.isActive !== 'boolean') {
                throw new common_1.BadRequestException('isActive deve ser um boolean');
            }
            const result = yield this.wahaIntegrationService.toggleSessionStatus(sessionId, credentialId, body.isActive, user === null || user === void 0 ? void 0 : user.id);
            console.log('✅ Controller: setSessionActive retornou:', result);
            return result;
        });
    }
    getQrCode(user, sessionId, credentialId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getQrCode chamado');
            console.log('🔄 SessionId:', sessionId);
            console.log('🔄 IntegrationId:', credentialId);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            const result = yield this.wahaIntegrationService.getSessionQrCode(sessionId, credentialId, user === null || user === void 0 ? void 0 : user.id);
            console.log('✅ Controller: getQrCode retornou:', {
                hasQrCode: !!result.qrCode,
                status: result.status,
                message: result.message,
            });
            return result;
        });
    }
    sendMessage(user, sessionId, credentialId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            console.log('🔄 Controller: sendMessage chamado');
            console.log('🔄 SessionId:', sessionId);
            console.log('🔄 IntegrationId:', credentialId);
            console.log('🔄 To:', body.to);
            console.log('🔄 Message:', ((_a = body.message) === null || _a === void 0 ? void 0 : _a.substring(0, 50)) + '...');
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            if (!((_b = body.to) === null || _b === void 0 ? void 0 : _b.trim())) {
                throw new common_1.BadRequestException('Destinatário é obrigatório');
            }
            if (!((_c = body.message) === null || _c === void 0 ? void 0 : _c.trim())) {
                throw new common_1.BadRequestException('Mensagem é obrigatória');
            }
            const result = yield this.wahaIntegrationService.sendMessage(sessionId, body.to.trim(), body.message.trim(), credentialId, user === null || user === void 0 ? void 0 : user.id);
            console.log('✅ Controller: sendMessage retornou:', result);
            return result;
        });
    }
    resetSession(user, sessionId, credentialId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: resetSession chamado');
            console.log('🔄 SessionId:', sessionId);
            console.log('🔄 IntegrationId:', credentialId);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            const sessions = yield this.wahaIntegrationService.getAllSessions(credentialId, user === null || user === void 0 ? void 0 : user.id);
            yield this.wahaIntegrationService.toggleSessionStatus(sessionId, credentialId, false, user === null || user === void 0 ? void 0 : user.id);
            yield this.wahaIntegrationService.toggleSessionStatus(sessionId, credentialId, true, user === null || user === void 0 ? void 0 : user.id);
            return {
                success: true,
                message: 'Sessão resetada com sucesso',
            };
        });
    }
    requestPairingCode(user, sessionId, credentialId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: requestPairingCode chamado');
            console.log('🔄 SessionId:', sessionId);
            console.log('🔄 IntegrationId:', credentialId);
            console.log('🔄 PhoneNumber:', body.phoneNumber);
            if (!credentialId) {
                throw new common_1.BadRequestException('IntegrationId é obrigatório');
            }
            if (!((_a = body.phoneNumber) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Número de telefone é obrigatório');
            }
            const sessions = yield this.wahaIntegrationService.getAllSessions(credentialId, user === null || user === void 0 ? void 0 : user.id);
            const pairingCode = `${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}`;
            return {
                pairingCode,
                message: 'Código de pareamento gerado com sucesso',
            };
        });
    }
};
exports.WahaIntegrationController = WahaIntegrationController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Obter todas as sessões de uma integração' }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de sessões',
        schema: {
            example: [
                {
                    id: 'uuid',
                    sessionId: 'session_123',
                    wahaSessionId: 'session_01k3m33bnc4yenyj4hkat0ks44',
                    name: 'Minha Sessão',
                    status: 'CONNECTED',
                    phoneNumber: '5511999999999',
                    isActive: true,
                    createdAt: '2024-01-01T00:00:00.000Z',
                    updatedAt: '2024-01-01T00:00:00.000Z',
                },
            ],
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('credentialId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "getAllSessions", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Criar nova sessão WhatsApp' }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Sessão criada com sucesso',
        schema: {
            example: {
                id: 'uuid',
                sessionId: 'session_123',
                wahaSessionId: 'session_01k3m33bnc4yenyj4hkat0ks44',
                name: 'Nova Sessão',
                status: 'DISCONNECTED',
                isActive: false,
                createdAt: '2024-01-01T00:00:00.000Z',
                updatedAt: '2024-01-01T00:00:00.000Z',
            },
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('credentialId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "createSession", null);
__decorate([
    (0, common_1.Get)(':sessionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter detalhes de uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Detalhes da sessão',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('credentialId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "getSessionDetails", null);
__decorate([
    (0, common_1.Delete)(':sessionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Deletar uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessão deletada com sucesso',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('credentialId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "deleteSession", null);
__decorate([
    (0, common_1.Patch)(':sessionId/active'),
    (0, swagger_1.ApiOperation)({ summary: 'Ativar/desativar uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Status da sessão alterado',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('credentialId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "setSessionActive", null);
__decorate([
    (0, common_1.Get)(':sessionId/qr'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter QR Code de uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'QR Code gerado',
        schema: {
            example: {
                qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
                message: 'QR Code gerado com sucesso',
                status: 'QR_READY',
            },
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('credentialId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "getQrCode", null);
__decorate([
    (0, common_1.Post)(':sessionId/send'),
    (0, swagger_1.ApiOperation)({ summary: 'Enviar mensagem via WhatsApp' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem enviada com sucesso',
        schema: {
            example: {
                success: true,
                messageId: 'msg_123',
                message: 'Mensagem enviada com sucesso',
            },
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('credentialId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Post)(':sessionId/reset'),
    (0, swagger_1.ApiOperation)({ summary: 'Resetar uma sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessão resetada com sucesso',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('credentialId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "resetSession", null);
__decorate([
    (0, common_1.Post)(':sessionId/pairing-code'),
    (0, swagger_1.ApiOperation)({ summary: 'Solicitar código de pareamento' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'credentialId',
        description: 'ID da integração',
        required: true,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Código de pareamento gerado',
        schema: {
            example: {
                pairingCode: '123-456-789',
                message: 'Código de pareamento gerado com sucesso',
            },
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('credentialId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], WahaIntegrationController.prototype, "requestPairingCode", null);
exports.WahaIntegrationController = WahaIntegrationController = __decorate([
    (0, swagger_1.ApiTags)('WAHA Integration'),
    (0, common_1.Controller)('sessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('api-key'),
    __metadata("design:paramtypes", [waha_credential_service_1.WahaIntegrationService])
], WahaIntegrationController);
//# sourceMappingURL=waha-credential.controller.js.map