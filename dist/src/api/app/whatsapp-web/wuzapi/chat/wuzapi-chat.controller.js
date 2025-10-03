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
exports.WuzapiChatController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wuzapi_chat_service_1 = require("./wuzapi-chat.service");
let WuzapiChatController = class WuzapiChatController {
    constructor(wuzapiChatService) {
        this.wuzapiChatService = wuzapiChatService;
    }
    sendText(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('messageDto', messageDto);
            return this.wuzapiChatService.sendText(userToken, messageDto);
        });
    }
    editMessage(userToken, editDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.editMessage(userToken, editDto);
        });
    }
    sendImage(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendImage(userToken, messageDto);
        });
    }
    sendAudio(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendAudio(userToken, messageDto);
        });
    }
    sendVideo(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendVideo(userToken, messageDto);
        });
    }
    sendDocument(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendDocument(userToken, messageDto);
        });
    }
    sendSticker(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendSticker(userToken, messageDto);
        });
    }
    sendLocation(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendLocation(userToken, messageDto);
        });
    }
    sendContact(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendContact(userToken, messageDto);
        });
    }
    sendTemplate(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendTemplate(userToken, messageDto);
        });
    }
    sendButtons(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendButtons(userToken, messageDto);
        });
    }
    sendList(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendList(userToken, messageDto);
        });
    }
    sendPoll(userToken, messageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.sendPoll(userToken, messageDto);
        });
    }
    deleteMessage(userToken, deleteDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.deleteMessage(userToken, deleteDto);
        });
    }
    markAsRead(userToken, markDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.markAsRead(userToken, markDto);
        });
    }
    reactToMessage(userToken, reactionDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.reactToMessage(userToken, reactionDto);
        });
    }
    downloadImage(userToken, downloadDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.downloadImage(userToken, downloadDto);
        });
    }
    downloadVideo(userToken, downloadDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.downloadVideo(userToken, downloadDto);
        });
    }
    downloadDocument(userToken, downloadDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.downloadDocument(userToken, downloadDto);
        });
    }
    downloadAudio(userToken, downloadDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.downloadAudio(userToken, downloadDto);
        });
    }
    setChatPresence(userToken, presenceDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiChatService.setChatPresence(userToken, presenceDto);
        });
    }
};
exports.WuzapiChatController = WuzapiChatController;
__decorate([
    (0, common_1.Post)('send/text'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia mensagem de texto',
        description: 'Envia uma mensagem de texto. Phone e Body são obrigatórios.'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem enviada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendText", null);
__decorate([
    (0, common_1.Post)('send/edit'),
    (0, swagger_1.ApiOperation)({
        summary: 'Edita mensagem',
        description: 'Edita uma mensagem previamente enviada pelo mesmo usuário'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem editada com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "editMessage", null);
__decorate([
    (0, common_1.Post)('send/image'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia imagem',
        description: 'Envia uma mensagem de imagem (deve ser base64 em formato PNG ou JPEG)'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Imagem enviada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendImage", null);
__decorate([
    (0, common_1.Post)('send/audio'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia áudio',
        description: 'Envia uma mensagem de áudio (deve ser base64 em formato opus, mime type audio/ogg)'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Áudio enviado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendAudio", null);
__decorate([
    (0, common_1.Post)('send/video'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia vídeo',
        description: 'Envia uma mensagem de vídeo (deve ser base64 em formato MP4 ou 3GPP)'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Vídeo enviado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendVideo", null);
__decorate([
    (0, common_1.Post)('send/document'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia documento',
        description: 'Envia qualquer documento (deve ser base64 usando application/octet-stream)'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Documento enviado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendDocument", null);
__decorate([
    (0, common_1.Post)('send/sticker'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia sticker',
        description: 'Envia uma mensagem de sticker (deve ser base64 em formato image/webp)'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sticker enviado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendSticker", null);
__decorate([
    (0, common_1.Post)('send/location'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia localização',
        description: 'Envia uma mensagem de localização'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Localização enviada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendLocation", null);
__decorate([
    (0, common_1.Post)('send/contact'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia contato',
        description: 'Envia uma mensagem de contato em formato VCARD'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Contato enviado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendContact", null);
__decorate([
    (0, common_1.Post)('send/template'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia template',
        description: 'Envia uma mensagem template que pode conter botões de resposta rápida, URL e chamada'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Template enviado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendTemplate", null);
__decorate([
    (0, common_1.Post)('send/buttons'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia botões',
        description: 'Envia uma mensagem com botões'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Botões enviados com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendButtons", null);
__decorate([
    (0, common_1.Post)('send/list'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia lista',
        description: 'Envia uma mensagem de lista'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista enviada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendList", null);
__decorate([
    (0, common_1.Post)('send/poll'),
    (0, swagger_1.ApiOperation)({
        summary: 'Envia enquete',
        description: 'Envia uma enquete para um grupo'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Enquete enviada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "sendPoll", null);
__decorate([
    (0, common_1.Post)('delete'),
    (0, swagger_1.ApiOperation)({
        summary: 'Deleta mensagem',
        description: 'Deleta uma mensagem enviada pelo mesmo usuário'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagem deletada com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "deleteMessage", null);
__decorate([
    (0, common_1.Post)('markread'),
    (0, swagger_1.ApiOperation)({
        summary: 'Marca como lida',
        description: 'Marca uma ou mais mensagens recebidas como lidas'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Mensagens marcadas como lidas com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "markAsRead", null);
__decorate([
    (0, common_1.Post)('react'),
    (0, swagger_1.ApiOperation)({
        summary: 'Reage à mensagem',
        description: 'Envia uma reação a alguma mensagem'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Reação enviada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "reactToMessage", null);
__decorate([
    (0, common_1.Post)('downloadimage'),
    (0, swagger_1.ApiOperation)({
        summary: 'Baixa imagem',
        description: 'Baixa uma imagem de uma mensagem e retorna em base64'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Imagem baixada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "downloadImage", null);
__decorate([
    (0, common_1.Post)('downloadvideo'),
    (0, swagger_1.ApiOperation)({
        summary: 'Baixa vídeo',
        description: 'Baixa um vídeo de uma mensagem e retorna em base64'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Vídeo baixado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "downloadVideo", null);
__decorate([
    (0, common_1.Post)('downloaddocument'),
    (0, swagger_1.ApiOperation)({
        summary: 'Baixa documento',
        description: 'Baixa um documento de uma mensagem e retorna em base64'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Documento baixado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "downloadDocument", null);
__decorate([
    (0, common_1.Post)('downloadaudio'),
    (0, swagger_1.ApiOperation)({
        summary: 'Baixa áudio',
        description: 'Baixa um áudio de uma mensagem e retorna em base64'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Áudio baixado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "downloadAudio", null);
__decorate([
    (0, common_1.Post)('presence'),
    (0, swagger_1.ApiOperation)({
        summary: 'Presença do chat',
        description: 'Envia indicação se está digitando ou não'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Presença do chat definida com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiChatController.prototype, "setChatPresence", null);
exports.WuzapiChatController = WuzapiChatController = __decorate([
    (0, swagger_1.ApiTags)('WuzAPI Chat'),
    (0, common_1.Controller)('wuzapi/chat'),
    __metadata("design:paramtypes", [wuzapi_chat_service_1.WuzapiChatService])
], WuzapiChatController);
//# sourceMappingURL=wuzapi-chat.controller.js.map