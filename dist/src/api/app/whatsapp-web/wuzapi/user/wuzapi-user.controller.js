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
exports.WuzapiUserController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wuzapi_user_service_1 = require("./wuzapi-user.service");
let WuzapiUserController = class WuzapiUserController {
    constructor(wuzapiUserService) {
        this.wuzapiUserService = wuzapiUserService;
    }
    getUserInfo(userToken, checkUserDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiUserService.getUserInfo(userToken, checkUserDto);
        });
    }
    checkUsers(userToken, checkUserDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiUserService.checkUsers(userToken, checkUserDto);
        });
    }
    setUserPresence(userToken, presenceDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiUserService.setUserPresence(userToken, presenceDto);
        });
    }
    getUserAvatar(userToken, avatarDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiUserService.getUserAvatar(userToken, avatarDto);
        });
    }
    getContacts(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiUserService.getContacts(userToken);
        });
    }
};
exports.WuzapiUserController = WuzapiUserController;
__decorate([
    (0, common_1.Post)('info'),
    (0, swagger_1.ApiOperation)({
        summary: 'Informações de usuários',
        description: 'Obtém informações extras sobre usuários do WhatsApp'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Informações obtidas com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiUserController.prototype, "getUserInfo", null);
__decorate([
    (0, common_1.Post)('check'),
    (0, swagger_1.ApiOperation)({
        summary: 'Verifica usuários',
        description: 'Verifica se usuários têm conta no WhatsApp'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Verificação concluída com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiUserController.prototype, "checkUsers", null);
__decorate([
    (0, common_1.Post)('presence'),
    (0, swagger_1.ApiOperation)({
        summary: 'Presença do usuário',
        description: 'Envia presença global do usuário (Disponível ou Indisponível)'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Presença definida com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiUserController.prototype, "setUserPresence", null);
__decorate([
    (0, common_1.Post)('avatar'),
    (0, swagger_1.ApiOperation)({
        summary: 'Avatar do usuário',
        description: 'Obtém informações sobre fotos de perfil dos usuários no WhatsApp'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Avatar obtido com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiUserController.prototype, "getUserAvatar", null);
__decorate([
    (0, common_1.Get)('contacts'),
    (0, swagger_1.ApiOperation)({
        summary: 'Lista de contatos',
        description: 'Obtém lista completa de contatos da conta conectada'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de contatos obtida com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiUserController.prototype, "getContacts", null);
exports.WuzapiUserController = WuzapiUserController = __decorate([
    (0, swagger_1.ApiTags)('WuzAPI User'),
    (0, common_1.Controller)('wuzapi/user'),
    __metadata("design:paramtypes", [wuzapi_user_service_1.WuzapiUserService])
], WuzapiUserController);
//# sourceMappingURL=wuzapi-user.controller.js.map