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
exports.WahaProfileController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../../../auth/jwt.auth.guard");
const waha_profile_service_1 = require("./waha-profile.service");
let WahaProfileController = class WahaProfileController {
    constructor(wahaProfileService) {
        this.wahaProfileService = wahaProfileService;
    }
    getProfile(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getProfile chamado para:', sessionId);
            const result = yield this.wahaProfileService.getProfile(sessionId);
            console.log('✅ Controller: getProfile retornou:', result);
            return result;
        });
    }
    updatePushName(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: updatePushName chamado para:', sessionId);
            console.log('🔄 PushName:', body.pushName);
            if (!((_a = body.pushName) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Nome de exibição é obrigatório');
            }
            const result = yield this.wahaProfileService.updatePushName(sessionId, body.pushName.trim());
            console.log('✅ Controller: updatePushName retornou:', result);
            return result;
        });
    }
    updateBusinessProfile(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: updateBusinessProfile chamado para:', sessionId);
            console.log('🔄 BusinessProfile:', body.businessProfile);
            if (!body.businessProfile) {
                throw new common_1.BadRequestException('Perfil de negócio é obrigatório');
            }
            const result = yield this.wahaProfileService.updateBusinessProfile(sessionId, body.businessProfile);
            console.log('✅ Controller: updateBusinessProfile retornou:', result);
            return result;
        });
    }
    updateProfilePicture(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: updateProfilePicture chamado para:', sessionId);
            console.log('🔄 Image type:', body.type);
            if (!((_a = body.image) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Imagem é obrigatória');
            }
            const result = yield this.wahaProfileService.updateProfilePicture(sessionId, body.image.trim(), body.type || 'image/jpeg');
            console.log('✅ Controller: updateProfilePicture retornou:', result);
            return result;
        });
    }
    getProfilePicture(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getProfilePicture chamado para:', sessionId);
            const result = yield this.wahaProfileService.getProfilePicture(sessionId);
            console.log('✅ Controller: getProfilePicture retornou');
            return result;
        });
    }
    createStatus(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔄 Controller: createStatus chamado para:', sessionId);
            console.log('🔄 Type:', body.type);
            console.log('🔄 Content:', body.content);
            if (!((_a = body.type) === null || _a === void 0 ? void 0 : _a.trim())) {
                throw new common_1.BadRequestException('Tipo do status é obrigatório');
            }
            if (!body.content) {
                throw new common_1.BadRequestException('Conteúdo do status é obrigatório');
            }
            const result = yield this.wahaProfileService.createStatus(sessionId, body.type.trim(), body.content);
            console.log('✅ Controller: createStatus retornou:', result);
            return result;
        });
    }
    getStatus(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getStatus chamado para:', sessionId);
            const result = yield this.wahaProfileService.getStatus(sessionId);
            console.log('✅ Controller: getStatus retornou:', result);
            return result;
        });
    }
    createContact(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: createContact chamado para:', sessionId);
            console.log('🔄 Contact:', body.contact);
            if (!body.contact) {
                throw new common_1.BadRequestException('Contato é obrigatório');
            }
            const result = yield this.wahaProfileService.createContact(sessionId, body.contact);
            console.log('✅ Controller: createContact retornou:', result);
            return result;
        });
    }
    getContacts(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getContacts chamado para:', sessionId);
            const result = yield this.wahaProfileService.getContacts(sessionId);
            console.log('✅ Controller: getContacts retornou:', result);
            return result;
        });
    }
    getContact(sessionId, contactId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getContact chamado para:', sessionId, contactId);
            const result = yield this.wahaProfileService.getContact(sessionId, contactId);
            console.log('✅ Controller: getContact retornou:', result);
            return result;
        });
    }
    updateContact(sessionId, contactId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: updateContact chamado para:', sessionId, contactId);
            console.log('🔄 Contact:', body.contact);
            if (!body.contact) {
                throw new common_1.BadRequestException('Dados do contato são obrigatórios');
            }
            const result = yield this.wahaProfileService.updateContact(sessionId, contactId, body.contact);
            console.log('✅ Controller: updateContact retornou:', result);
            return result;
        });
    }
    createChat(sessionId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: createChat chamado para:', sessionId);
            console.log('🔄 Chat:', body.chat);
            if (!body.chat) {
                throw new common_1.BadRequestException('Dados do chat são obrigatórios');
            }
            const result = yield this.wahaProfileService.createChat(sessionId, body.chat);
            console.log('✅ Controller: createChat retornou:', result);
            return result;
        });
    }
    getChats(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getChats chamado para:', sessionId);
            const result = yield this.wahaProfileService.getChats(sessionId);
            console.log('✅ Controller: getChats retornou:', result);
            return result;
        });
    }
    getChat(sessionId, chatId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 Controller: getChat chamado para:', sessionId, chatId);
            const result = yield this.wahaProfileService.getChat(sessionId, chatId);
            console.log('✅ Controller: getChat retornou:', result);
            return result;
        });
    }
};
exports.WahaProfileController = WahaProfileController;
__decorate([
    (0, common_1.Get)(':sessionId'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter informações do perfil da sessão' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Informações do perfil',
        schema: {
            example: {
                id: '5511999999999@c.us',
                pushName: 'Meu Nome',
                businessProfile: {
                    description: 'Descrição do negócio',
                    email: 'contato@empresa.com',
                    website: ['https://empresa.com'],
                },
                profilePicture: 'data:image/jpeg;base64,...',
            },
        },
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Put)(':sessionId/push-name'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar nome de exibição do perfil' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Nome atualizado com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "updatePushName", null);
__decorate([
    (0, common_1.Put)(':sessionId/business-profile'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar perfil de negócio' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil de negócio atualizado com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "updateBusinessProfile", null);
__decorate([
    (0, common_1.Post)(':sessionId/profile-picture'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar foto do perfil' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Foto do perfil atualizada com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "updateProfilePicture", null);
__decorate([
    (0, common_1.Get)(':sessionId/profile-picture'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter foto do perfil' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Foto do perfil',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "getProfilePicture", null);
__decorate([
    (0, common_1.Post)(':sessionId/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Criar status' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Status criado com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "createStatus", null);
__decorate([
    (0, common_1.Get)(':sessionId/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter status' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de status',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Post)(':sessionId/contacts'),
    (0, swagger_1.ApiOperation)({ summary: 'Criar contato' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Contato criado com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "createContact", null);
__decorate([
    (0, common_1.Get)(':sessionId/contacts'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter contatos' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de contatos',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "getContacts", null);
__decorate([
    (0, common_1.Get)(':sessionId/contacts/:contactId'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter contato específico' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiParam)({
        name: 'contactId',
        description: 'ID do contato',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Detalhes do contato',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Param)('contactId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "getContact", null);
__decorate([
    (0, common_1.Put)(':sessionId/contacts/:contactId'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar contato' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiParam)({
        name: 'contactId',
        description: 'ID do contato',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Contato atualizado com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Param)('contactId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "updateContact", null);
__decorate([
    (0, common_1.Post)(':sessionId/chats'),
    (0, swagger_1.ApiOperation)({ summary: 'Criar chat' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Chat criado com sucesso',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "createChat", null);
__decorate([
    (0, common_1.Get)(':sessionId/chats'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter chats' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de chats',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "getChats", null);
__decorate([
    (0, common_1.Get)(':sessionId/chats/:chatId'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter chat específico' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'ID da sessão',
    }),
    (0, swagger_1.ApiParam)({
        name: 'chatId',
        description: 'ID do chat',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Detalhes do chat',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Param)('chatId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WahaProfileController.prototype, "getChat", null);
exports.WahaProfileController = WahaProfileController = __decorate([
    (0, swagger_1.ApiTags)('WAHA Profile'),
    (0, common_1.Controller)('api/apps/waha/profile'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('api-key'),
    __metadata("design:paramtypes", [waha_profile_service_1.WahaProfileService])
], WahaProfileController);
//# sourceMappingURL=waha-profile.controller.js.map