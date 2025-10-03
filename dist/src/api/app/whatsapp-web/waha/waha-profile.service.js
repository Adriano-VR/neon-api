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
var WahaProfileService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaProfileService = void 0;
const common_1 = require("@nestjs/common");
const waha_config_1 = require("../../../../config/waha.config");
const axios_1 = require("axios");
let WahaProfileService = WahaProfileService_1 = class WahaProfileService {
    constructor() {
        this.logger = new common_1.Logger(WahaProfileService_1.name);
        this.axiosInstance = axios_1.default.create({
            baseURL: waha_config_1.wahaConfig.baseUrl,
            timeout: waha_config_1.wahaConfig.timeout,
            headers: waha_config_1.wahaHeaders,
        });
        this.logger.log(`🚀 WahaProfileService inicializado - URL: ${waha_config_1.wahaConfig.baseUrl}`);
    }
    getProfile(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo perfil da sessão: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/me`);
                this.logger.log(`✅ Perfil obtido: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter perfil da sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    updatePushName(sessionId, pushName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Atualizando nome de exibição: ${sessionId} -> ${pushName}`);
                const response = yield this.axiosInstance.put(`/api/sessions/${sessionId}/profile/push-name`, {
                    pushName,
                });
                this.logger.log(`✅ Nome de exibição atualizado: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar nome de exibição:`, error.message);
                throw error;
            }
        });
    }
    updateBusinessProfile(sessionId, businessProfile) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Atualizando perfil de negócio: ${sessionId}`);
                const response = yield this.axiosInstance.put(`/api/sessions/${sessionId}/profile/business`, {
                    businessProfile,
                });
                this.logger.log(`✅ Perfil de negócio atualizado: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar perfil de negócio:`, error.message);
                throw error;
            }
        });
    }
    updateProfilePicture(sessionId_1, image_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, image, type = 'image/jpeg') {
            try {
                this.logger.log(`🔄 Atualizando foto do perfil: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/profile/picture`, {
                    image,
                    type,
                });
                this.logger.log(`✅ Foto do perfil atualizada: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar foto do perfil:`, error.message);
                throw error;
            }
        });
    }
    getProfilePicture(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo foto do perfil: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/profile/picture`);
                this.logger.log(`✅ Foto do perfil obtida: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter foto do perfil:`, error.message);
                throw error;
            }
        });
    }
    createStatus(sessionId, type, content) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Criando status: ${sessionId}, Tipo: ${type}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/status`, {
                    type,
                    content,
                });
                this.logger.log(`✅ Status criado: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar status:`, error.message);
                throw error;
            }
        });
    }
    getStatus(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo status: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/status`);
                this.logger.log(`✅ Status obtidos: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter status:`, error.message);
                throw error;
            }
        });
    }
    createContact(sessionId, contact) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Criando contato: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/contacts`, {
                    contact,
                });
                this.logger.log(`✅ Contato criado: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar contato:`, error.message);
                throw error;
            }
        });
    }
    getContacts(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo contatos: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/contacts`);
                this.logger.log(`✅ Contatos obtidos: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter contatos:`, error.message);
                throw error;
            }
        });
    }
    getContact(sessionId, contactId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo contato: ${sessionId}, ContactId: ${contactId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/contacts/${contactId}`);
                this.logger.log(`✅ Contato obtido: ${contactId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter contato:`, error.message);
                throw error;
            }
        });
    }
    updateContact(sessionId, contactId, contact) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Atualizando contato: ${sessionId}, ContactId: ${contactId}`);
                const response = yield this.axiosInstance.put(`/api/sessions/${sessionId}/contacts/${contactId}`, {
                    contact,
                });
                this.logger.log(`✅ Contato atualizado: ${contactId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar contato:`, error.message);
                throw error;
            }
        });
    }
    createChat(sessionId, chat) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Criando chat: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/chats`, {
                    chat,
                });
                this.logger.log(`✅ Chat criado: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar chat:`, error.message);
                throw error;
            }
        });
    }
    getChats(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo chats: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/chats`);
                this.logger.log(`✅ Chats obtidos: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter chats:`, error.message);
                throw error;
            }
        });
    }
    getChat(sessionId, chatId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo chat: ${sessionId}, ChatId: ${chatId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/chats/${chatId}`);
                this.logger.log(`✅ Chat obtido: ${chatId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter chat:`, error.message);
                throw error;
            }
        });
    }
    getLabels(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo labels: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/labels`);
                this.logger.log(`✅ Labels obtidos: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter labels:`, error.message);
                throw error;
            }
        });
    }
    createLabel(sessionId, label) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Criando label: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/labels`, {
                    label,
                });
                this.logger.log(`✅ Label criado: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar label:`, error.message);
                throw error;
            }
        });
    }
    updateLabel(sessionId, labelId, label) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Atualizando label: ${sessionId}, LabelId: ${labelId}`);
                const response = yield this.axiosInstance.put(`/api/sessions/${sessionId}/labels/${labelId}`, {
                    label,
                });
                this.logger.log(`✅ Label atualizado: ${labelId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar label:`, error.message);
                throw error;
            }
        });
    }
    deleteLabel(sessionId, labelId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Deletando label: ${sessionId}, LabelId: ${labelId}`);
                const response = yield this.axiosInstance.delete(`/api/sessions/${sessionId}/labels/${labelId}`);
                this.logger.log(`✅ Label deletado: ${labelId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao deletar label:`, error.message);
                throw error;
            }
        });
    }
    getCalls(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo chamadas: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/calls`);
                this.logger.log(`✅ Chamadas obtidas: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter chamadas:`, error.message);
                throw error;
            }
        });
    }
    makeCall(sessionId, callData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Fazendo chamada: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/calls`, callData);
                this.logger.log(`✅ Chamada iniciada: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao fazer chamada:`, error.message);
                throw error;
            }
        });
    }
    endCall(sessionId, callId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Finalizando chamada: ${sessionId}, CallId: ${callId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/calls/${callId}/end`);
                this.logger.log(`✅ Chamada finalizada: ${callId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao finalizar chamada:`, error.message);
                throw error;
            }
        });
    }
};
exports.WahaProfileService = WahaProfileService;
exports.WahaProfileService = WahaProfileService = WahaProfileService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], WahaProfileService);
//# sourceMappingURL=waha-profile.service.js.map