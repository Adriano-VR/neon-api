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
exports.WahaMessageController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../../../auth/jwt.auth.guard");
const waha_message_service_1 = require("./waha-message.service");
let WahaMessageController = class WahaMessageController {
    constructor(wahaMessageService) {
        this.wahaMessageService = wahaMessageService;
    }
    sendTextMessage(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            console.log('🔄 Controller: sendTextMessage chamado para:', sessionId);
            console.log('🔄 To:', body.to);
            console.log('🔄 Text:', ((_a = body.text) === null || _a === void 0 ? void 0 : _a.substring(0, 50)) + '...');
            if (!((_b = body.to) === null || _b === void 0 ? void 0 : _b.trim())) {
                throw new common_1.BadRequestException('Destinatário é obrigatório');
            }
            if (!((_c = body.text) === null || _c === void 0 ? void 0 : _c.trim())) {
                throw new common_1.BadRequestException('Texto da mensagem é obrigatório');
            }
            const result = yield this.wahaMessageService.sendTextMessage(sessionId, body.to.trim(), body.text.trim(), body.options);
            console.log('✅ Controller: sendTextMessage retornou:', result);
            return result;
        });
    }
    sendMediaMessage(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            console.log('🔄 Controller: sendMediaMessage chamado para:', sessionId);
            console.log('🔄 To:', body.to);
            console.log('🔄 Media type:', (_a = body.media) === null || _a === void 0 ? void 0 : _a.type);
            if (!((_b = body.to) === null || _b === void 0 ? void 0 : _b.trim())) {
                throw new common_1.BadRequestException('Destinatário é obrigatório');
            }
            if (!body.media) {
                throw new common_1.BadRequestException('Mídia é obrigatória');
            }
            const result = yield this.wahaMessageService.sendMediaMessage(sessionId, body.to.trim(), body.media, body.caption, body.options);
            console.log('✅ Controller: sendMediaMessage retornou:', result);
            return result;
        });
    }
    sendLocationMessage(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: sendLocationMessage chamado para:', sessionId);
            console.log('🔄 To:', body.to);
            console.log('🔄 Location:', body.location);
            if (!((_a = body.to) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Destinatário é obrigatório');
            }
            if (!body.location) {
                throw new common_1.BadRequestException('Localização é obrigatória');
            }
            const result = yield this.wahaMessageService.sendLocationMessage(sessionId, body.to.trim(), body.location, body.options);
            console.log('✅ Controller: sendLocationMessage retornou:', result);
            return result;
        });
    }
    sendContactMessage(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: sendContactMessage chamado para:', sessionId);
            console.log('🔄 To:', body.to);
            console.log('🔄 Contact:', body.contact);
            if (!((_a = body.to) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Destinatário é obrigatório');
            }
            if (!body.contact) {
                throw new common_1.BadRequestException('Contato é obrigatório');
            }
            const result = yield this.wahaMessageService.sendContactMessage(sessionId, body.to.trim(), body.contact, body.options);
            console.log('✅ Controller: sendContactMessage retornou:', result);
            return result;
        });
    }
    getMessages(sessionId, chatId, limit, offset) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: getMessages chamado para:', sessionId);
            console.log('🔄 ChatId:', chatId);
            console.log('🔄 Limit:', limit);
            console.log('🔄 Offset:', offset);
            if (!(chatId === null || chatId === void 0 ? void 0 : chatId.trim())) {
                throw new common_1.BadRequestException('ID do chat é obrigatório');
            }
            const options = {
                limit: limit ? parseInt(limit, 10) : 50,
                offset: offset ? parseInt(offset, 10) : 0,
            };
            const result = yield this.wahaMessageService.getMessages(sessionId, chatId.trim(), options);
            console.log('✅ Controller: getMessages retornou:', (_a = result.messages) === null || _a === void 0 ? void 0 : _a.length, 'mensagens');
            return result;
        });
    }
    markMessagesAsRead(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: markMessagesAsRead chamado para:', sessionId);
            console.log('🔄 ChatId:', body.chatId);
            console.log('🔄 MessageIds:', body.messageIds);
            if (!((_a = body.chatId) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('ID do chat é obrigatório');
            }
            const result = yield this.wahaMessageService.markMessagesAsRead(sessionId, body.chatId.trim(), body.messageIds);
            console.log('✅ Controller: markMessagesAsRead retornou:', result);
            return result;
        });
    }
    sendTypingIndicator(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: sendTypingIndicator chamado para:', sessionId);
            console.log('🔄 ChatId:', body.chatId);
            console.log('🔄 Duration:', body.duration);
            if (!((_a = body.chatId) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('ID do chat é obrigatório');
            }
            const result = yield this.wahaMessageService.sendTypingIndicator(sessionId, body.chatId.trim(), body.duration || 5000);
            console.log('✅ Controller: sendTypingIndicator retornou:', result);
            return result;
        });
    }
};
exports.WahaMessageController = WahaMessageController;
__decorate([
    (0, common_1.Post)(':sessionId/send'),
    (0, swagger_1.ApiOperation)({ summary: 'Enviar mensagem de texto' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem enviada com sucesso',
        schema: {
            example: {
                id: 'msg_123',
                timestamp: '2024-01-01T00:00:00.000Z',
                status: 'SENT',
            },
        },
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaMessageController.prototype, "sendTextMessage", null);
__decorate([
    (0, common_1.Post)(':sessionId/send-media'),
    (0, swagger_1.ApiOperation)({ summary: 'Enviar mensagem de mídia' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem de mídia enviada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaMessageController.prototype, "sendMediaMessage", null);
__decorate([
    (0, common_1.Post)(':sessionId/send-location'),
    (0, swagger_1.ApiOperation)({ summary: 'Enviar mensagem de localização' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem de localização enviada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaMessageController.prototype, "sendLocationMessage", null);
__decorate([
    (0, common_1.Post)(':sessionId/send-contact'),
    (0, swagger_1.ApiOperation)({ summary: 'Enviar mensagem de contato' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem de contato enviada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaMessageController.prototype, "sendContactMessage", null);
__decorate([
    (0, common_1.Get)(':sessionId/messages'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter mensagens de um chat' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'chatId',
        description: 'ID do chat',
        required: true,
    }),
    (0, swagger_1.ApiQuery)({
        name: 'limit',
        description: 'Limite de mensagens',
        required: false,
    }),
    (0, swagger_1.ApiQuery)({
        name: 'offset',
        description: 'Offset para paginação',
        required: false,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de mensagens',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Query)('chatId')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], WahaMessageController.prototype, "getMessages", null);
__decorate([
    (0, common_1.Post)(':sessionId/messages/read'),
    (0, swagger_1.ApiOperation)({ summary: 'Marcar mensagens como lidas' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagens marcadas como lidas',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaMessageController.prototype, "markMessagesAsRead", null);
__decorate([
    (0, common_1.Post)(':sessionId/messages/typing'),
    (0, swagger_1.ApiOperation)({ summary: 'Enviar indicador de digitação' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Indicador de digitação enviado',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaMessageController.prototype, "sendTypingIndicator", null);
exports.WahaMessageController = WahaMessageController = __decorate([
    (0, swagger_1.ApiTags)('WAHA Messages'),
    (0, common_1.Controller)('api/apps/waha/messages'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('api-key'),
    __metadata("design:paramtypes", [waha_message_service_1.WahaMessageService])
], WahaMessageController);
//# sourceMappingURL=waha-message.controller.js.map