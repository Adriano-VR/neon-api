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
exports.WuzapiGroupController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wuzapi_group_service_1 = require("./wuzapi-group.service");
let WuzapiGroupController = class WuzapiGroupController {
    constructor(wuzapiGroupService) {
        this.wuzapiGroupService = wuzapiGroupService;
    }
    createGroup(userToken, groupDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.createGroup(userToken, groupDto);
        });
    }
    listGroups(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.listGroups(userToken);
        });
    }
    getGroupInfo(userToken, groupJID) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.getGroupInfo(userToken, groupJID);
        });
    }
    getGroupInviteLink(userToken_1, groupJID_1) {
        return __awaiter(this, arguments, void 0, function* (userToken, groupJID, reset = false) {
            return this.wuzapiGroupService.getGroupInviteLink(userToken, groupJID, reset);
        });
    }
    setGroupLocked(userToken, lockedDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.setGroupLocked(userToken, lockedDto);
        });
    }
    setGroupEphemeral(userToken, ephemeralDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.setGroupEphemeral(userToken, ephemeralDto);
        });
    }
    setGroupPhoto(userToken, photoDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.setGroupPhoto(userToken, photoDto);
        });
    }
    removeGroupPhoto(userToken, removeDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.removeGroupPhoto(userToken, removeDto);
        });
    }
    leaveGroup(userToken, leaveDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.leaveGroup(userToken, leaveDto);
        });
    }
    setGroupName(userToken, nameDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.setGroupName(userToken, nameDto);
        });
    }
    setGroupTopic(userToken, topicDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.setGroupTopic(userToken, topicDto);
        });
    }
    setGroupAnnounce(userToken, announceDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.setGroupAnnounce(userToken, announceDto);
        });
    }
    joinGroup(userToken, joinDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.joinGroup(userToken, joinDto);
        });
    }
    getGroupInviteInfo(userToken, inviteDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.getGroupInviteInfo(userToken, inviteDto);
        });
    }
    updateGroupParticipants(userToken, updateDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiGroupService.updateGroupParticipants(userToken, updateDto);
        });
    }
};
exports.WuzapiGroupController = WuzapiGroupController;
__decorate([
    (0, common_1.Post)('create'),
    (0, swagger_1.ApiOperation)({
        summary: 'Cria grupo',
        description: 'Cria um novo grupo do WhatsApp com o nome e participantes especificados'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Grupo criado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "createGroup", null);
__decorate([
    (0, common_1.Get)('list'),
    (0, swagger_1.ApiOperation)({
        summary: 'Lista grupos',
        description: 'Retorna lista completa de grupos inscritos'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de grupos obtida com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "listGroups", null);
__decorate([
    (0, common_1.Get)('info'),
    (0, swagger_1.ApiOperation)({
        summary: 'Informações do grupo',
        description: 'Retorna informações sobre um grupo específico'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiQuery)({
        name: 'groupJID',
        description: 'JID do grupo para obter informações',
        type: 'string'
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Informações do grupo obtidas com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Query)('groupJID')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "getGroupInfo", null);
__decorate([
    (0, common_1.Get)('invitelink'),
    (0, swagger_1.ApiOperation)({
        summary: 'Link de convite do grupo',
        description: 'Obtém link de convite do grupo, opcionalmente resetando para criar um novo'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiQuery)({
        name: 'groupJID',
        description: 'JID do grupo para obter link de convite',
        type: 'string'
    }),
    (0, swagger_1.ApiQuery)({
        name: 'reset',
        description: 'Se deve revogar o link antigo e gerar um novo',
        type: 'boolean',
        required: false
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Link de convite obtido com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Query)('groupJID')),
    __param(2, (0, common_1.Query)('reset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Boolean]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "getGroupInviteLink", null);
__decorate([
    (0, common_1.Post)('locked'),
    (0, swagger_1.ApiOperation)({
        summary: 'Status de bloqueio do grupo',
        description: 'Configura se apenas admins podem modificar informações do grupo'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Status de bloqueio definido com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "setGroupLocked", null);
__decorate([
    (0, common_1.Post)('ephemeral'),
    (0, swagger_1.ApiOperation)({
        summary: 'Mensagens efêmeras',
        description: 'Configura mensagens que desaparecem automaticamente após duração especificada'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Timer efêmero definido com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "setGroupEphemeral", null);
__decorate([
    (0, common_1.Post)('photo'),
    (0, swagger_1.ApiOperation)({
        summary: 'Altera foto do grupo',
        description: 'Permite alterar foto/imagem do grupo. Retorna o ID da imagem'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Foto do grupo alterada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "setGroupPhoto", null);
__decorate([
    (0, common_1.Post)('photo/remove'),
    (0, swagger_1.ApiOperation)({
        summary: 'Remove foto do grupo',
        description: 'Remove a foto/imagem atual do grupo especificado'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Foto do grupo removida com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "removeGroupPhoto", null);
__decorate([
    (0, common_1.Post)('leave'),
    (0, swagger_1.ApiOperation)({
        summary: 'Sai do grupo',
        description: 'Remove o usuário autenticado do grupo especificado'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Saiu do grupo com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "leaveGroup", null);
__decorate([
    (0, common_1.Post)('name'),
    (0, swagger_1.ApiOperation)({
        summary: 'Altera nome do grupo',
        description: 'Atualiza o nome do grupo especificado'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Nome do grupo alterado com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "setGroupName", null);
__decorate([
    (0, common_1.Post)('topic'),
    (0, swagger_1.ApiOperation)({
        summary: 'Define tópico do grupo',
        description: 'Atualiza o tópico ou descrição do grupo especificado'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Tópico do grupo definido com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "setGroupTopic", null);
__decorate([
    (0, common_1.Post)('announce'),
    (0, swagger_1.ApiOperation)({
        summary: 'Modo de anúncio',
        description: 'Ativa ou desativa modo de anúncio (apenas admins podem enviar mensagens)'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Modo de anúncio definido com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "setGroupAnnounce", null);
__decorate([
    (0, common_1.Post)('join'),
    (0, swagger_1.ApiOperation)({
        summary: 'Entra no grupo',
        description: 'Entra no grupo do WhatsApp usando o código de convite fornecido'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Entrou no grupo com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "joinGroup", null);
__decorate([
    (0, common_1.Post)('inviteinfo'),
    (0, swagger_1.ApiOperation)({
        summary: 'Informações do convite',
        description: 'Retorna detalhes sobre um grupo do WhatsApp dado um código de convite'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Informações do convite obtidas com sucesso',
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "getGroupInviteInfo", null);
__decorate([
    (0, common_1.Post)('updateparticipants'),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualiza participantes',
        description: 'Adiciona, remove, promove ou rebaixa participantes do grupo'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'token',
        description: 'Token do usuário',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Participantes atualizados com sucesso'
    }),
    __param(0, (0, common_1.Headers)('token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiGroupController.prototype, "updateGroupParticipants", null);
exports.WuzapiGroupController = WuzapiGroupController = __decorate([
    (0, swagger_1.ApiTags)('WuzAPI Group'),
    (0, common_1.Controller)('wuzapi/group'),
    __metadata("design:paramtypes", [wuzapi_group_service_1.WuzapiGroupService])
], WuzapiGroupController);
//# sourceMappingURL=wuzapi-group.controller.js.map