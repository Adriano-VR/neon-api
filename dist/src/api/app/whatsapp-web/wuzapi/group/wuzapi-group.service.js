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
var WuzapiGroupService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiGroupService = void 0;
const common_1 = require("@nestjs/common");
const wuzapi_api_service_1 = require("../services/wuzapi-api.service");
let WuzapiGroupService = WuzapiGroupService_1 = class WuzapiGroupService {
    constructor(wuzapiApiService) {
        this.wuzapiApiService = wuzapiApiService;
        this.logger = new common_1.Logger(WuzapiGroupService_1.name);
    }
    createGroup(userToken, groupData) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log(`Criando grupo: ${groupData.Name}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/create', groupData);
                this.logger.log(`Grupo criado com sucesso: ${(_a = response.data) === null || _a === void 0 ? void 0 : _a.JID}`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    listGroups(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.logger.log('Listando grupos inscritos');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get('/group/list');
                this.logger.log(`Listados ${((_b = (_a = response.data) === null || _a === void 0 ? void 0 : _a.Groups) === null || _b === void 0 ? void 0 : _b.length) || 0} grupos`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getGroupInfo(userToken, groupJID) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Obtendo informações do grupo: ${groupJID}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get(`/group/info?groupJID=${groupJID}`);
                this.logger.log('Informações do grupo obtidas com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getGroupInviteLink(userToken_1, groupJID_1) {
        return __awaiter(this, arguments, void 0, function* (userToken, groupJID, reset = false) {
            this.logger.log(`Obtendo link de convite do grupo: ${groupJID}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get(`/group/invitelink?groupJID=${groupJID}&reset=${reset}`);
                this.logger.log('Link de convite obtido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setGroupLocked(userToken, lockedData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Definindo status de bloqueio do grupo: ${lockedData.GroupJID} - ${lockedData.Locked ? 'bloqueado' : 'desbloqueado'}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/locked', lockedData);
                this.logger.log('Status de bloqueio do grupo definido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setGroupEphemeral(userToken, ephemeralData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Definindo timer efêmero do grupo: ${ephemeralData.GroupJID} - ${ephemeralData.Duration}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/ephemeral', ephemeralData);
                this.logger.log('Timer efêmero do grupo definido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setGroupPhoto(userToken, photoData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Alterando foto do grupo: ${photoData.GroupJID}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/photo', photoData);
                this.logger.log('Foto do grupo alterada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    removeGroupPhoto(userToken, removeData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Removendo foto do grupo: ${removeData.GroupJID}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/photo/remove', removeData);
                this.logger.log('Foto do grupo removida com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    leaveGroup(userToken, leaveData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Saindo do grupo: ${leaveData.GroupJID}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/leave', leaveData);
                this.logger.log('Saiu do grupo com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setGroupName(userToken, nameData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Alterando nome do grupo: ${nameData.GroupJID} - ${nameData.Name}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/name', nameData);
                this.logger.log('Nome do grupo alterado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setGroupTopic(userToken, topicData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Definindo tópico do grupo: ${topicData.GroupJID}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/topic', topicData);
                this.logger.log('Tópico do grupo definido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setGroupAnnounce(userToken, announceData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Definindo modo de anúncio do grupo: ${announceData.GroupJID} - ${announceData.Announce ? 'ativado' : 'desativado'}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/announce', announceData);
                this.logger.log('Modo de anúncio do grupo definido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    joinGroup(userToken, joinData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Entrando no grupo: ${joinData.Code}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/join', joinData);
                this.logger.log('Entrou no grupo com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getGroupInviteInfo(userToken, inviteData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Obtendo informações do convite: ${inviteData.Code}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/inviteinfo', inviteData);
                this.logger.log('Informações do convite obtidas com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    updateGroupParticipants(userToken, updateData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Atualizando participantes do grupo: ${updateData.GroupJID} - ${updateData.Action} - ${updateData.Phone.length} participantes`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/group/updateparticipants', updateData);
                this.logger.log('Participantes do grupo atualizados com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
};
exports.WuzapiGroupService = WuzapiGroupService;
exports.WuzapiGroupService = WuzapiGroupService = WuzapiGroupService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wuzapi_api_service_1.WuzapiApiService])
], WuzapiGroupService);
//# sourceMappingURL=wuzapi-group.service.js.map