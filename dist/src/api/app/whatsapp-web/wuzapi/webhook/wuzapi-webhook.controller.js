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
exports.WuzapiWebhookController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wuzapi_webhook_service_1 = require("./wuzapi-webhook.service");
let WuzapiWebhookController = class WuzapiWebhookController {
    constructor(wuzapiWebhookService) {
        this.wuzapiWebhookService = wuzapiWebhookService;
    }
    getWebhook(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiWebhookService.getWebhook(userToken);
        });
    }
    setWebhook(userToken, webhookDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiWebhookService.setWebhook(userToken, webhookDto);
        });
    }
    updateWebhook(userToken, webhookDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiWebhookService.updateWebhook(userToken, webhookDto);
        });
    }
    deleteWebhook(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiWebhookService.deleteWebhook(userToken);
        });
    }
};
exports.WuzapiWebhookController = WuzapiWebhookController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Obtém webhook configurado',
        description: 'Retorna webhook configurado e eventos inscritos'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Webhook obtido com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiWebhookController.prototype, "getWebhook", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Configura webhook',
        description: 'Define webhook que será usado para POST de informações quando mensagens são recebidas'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Webhook configurado com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiWebhookController.prototype, "setWebhook", null);
__decorate([
    (0, common_1.Put)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualiza webhook',
        description: 'Atualiza URL do webhook, eventos e status de ativação'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Webhook atualizado com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiWebhookController.prototype, "updateWebhook", null);
__decorate([
    (0, common_1.Delete)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Remove webhook',
        description: 'Remove webhook configurado e limpa eventos do usuário'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Webhook removido com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiWebhookController.prototype, "deleteWebhook", null);
exports.WuzapiWebhookController = WuzapiWebhookController = __decorate([
    (0, swagger_1.ApiTags)('WuzAPI Webhook'),
    (0, common_1.Controller)('wuzapi/webhook'),
    __metadata("design:paramtypes", [wuzapi_webhook_service_1.WuzapiWebhookService])
], WuzapiWebhookController);
//# sourceMappingURL=wuzapi-webhook.controller.js.map