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
var WahaSessionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaSessionService = void 0;
const common_1 = require("@nestjs/common");
const waha_config_1 = require("../../../../config/waha.config");
const axios_1 = require("axios");
let WahaSessionService = WahaSessionService_1 = class WahaSessionService {
    constructor() {
        this.logger = new common_1.Logger(WahaSessionService_1.name);
        this.axiosInstance = axios_1.default.create({
            baseURL: waha_config_1.wahaConfig.baseUrl,
            timeout: waha_config_1.wahaConfig.timeout,
            headers: waha_config_1.wahaHeaders,
        });
        this.logger.log(`🚀 WahaSessionService inicializado - URL: ${waha_config_1.wahaConfig.baseUrl}`);
    }
    listSessions() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('🔄 Listando sessões do WAHA');
                const response = yield this.axiosInstance.get('/api/sessions/');
                this.logger.log(`✅ Encontradas ${response.data.length} sessões`);
                return response.data;
            }
            catch (error) {
                this.logger.error('❌ Erro ao listar sessões:', error.message);
                throw error;
            }
        });
    }
    getSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Obtendo detalhes da sessão: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}`);
                this.logger.log(`✅ Detalhes obtidos para sessão: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    createSession(name, config) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Criando sessão: ${name}`);
                const sessionData = {
                    name: name,
                    config: config || {
                        engine: waha_config_1.wahaConfig.engine,
                        webhooks: waha_config_1.wahaConfig.webhookUrl
                            ? [
                                {
                                    url: waha_config_1.wahaConfig.webhookUrl,
                                    events: waha_config_1.wahaConfig.webhookEvents,
                                },
                            ]
                            : [],
                        metadata: {
                            description: 'Sessão criada via API SuperSquad',
                            created_by: 'super-squad-backend',
                            created_at: new Date().toISOString(),
                        },
                    },
                };
                const response = yield this.axiosInstance.post('/api/sessions/', sessionData);
                this.logger.log(`✅ Sessão criada: ${name}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao criar sessão ${name}:`, error.message);
                throw error;
            }
        });
    }
    updateSession(sessionId, config) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Atualizando sessão: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}`, { config });
                this.logger.log(`✅ Sessão atualizada: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao atualizar sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    deleteSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Deletando sessão: ${sessionId}`);
                yield this.axiosInstance.delete(`/api/sessions/${sessionId}`);
                this.logger.log(`✅ Sessão deletada: ${sessionId}`);
                return { success: true, message: 'Sessão deletada com sucesso' };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao deletar sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    startSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Iniciando sessão: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/start`);
                this.logger.log(`✅ Sessão iniciada: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao iniciar sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    stopSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Parando sessão: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/stop`);
                this.logger.log(`✅ Sessão parada: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao parar sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    restartSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Reiniciando sessão: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/restart`);
                this.logger.log(`✅ Sessão reiniciada: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao reiniciar sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    logoutSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Fazendo logout da sessão: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/logout`);
                this.logger.log(`✅ Logout realizado: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao fazer logout da sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    getScreenshot(sessionId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, format = 'binary') {
            try {
                this.logger.log(`🔄 Obtendo screenshot da sessão: ${sessionId} (formato: ${format})`);
                const headers = {};
                if (format === 'base64') {
                    headers['Accept'] = 'application/json';
                }
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}/screenshot`, { headers });
                this.logger.log(`✅ Screenshot obtido: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter screenshot da sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    getMe(sessionId) {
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
    getQRCode(sessionId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, format = 'binary') {
            try {
                this.logger.log(`🔄 Obtendo QR Code da sessão: ${sessionId} (formato: ${format})`);
                let url = `/api/${sessionId}/auth/qr`;
                const headers = {};
                if (format === 'base64') {
                    headers['Accept'] = 'application/json';
                }
                else if (format === 'raw') {
                    url += '?format=raw';
                }
                const response = yield this.axiosInstance.get(url, { headers });
                this.logger.log(`✅ QR Code obtido: ${sessionId}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter QR Code da sessão ${sessionId}:`, error.message);
                throw error;
            }
        });
    }
    requestPairingCode(sessionId, phoneNumber) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Solicitando código de pareamento para: ${phoneNumber}`);
                const response = yield this.axiosInstance.post(`/api/${sessionId}/auth/request-code`, {
                    phoneNumber,
                });
                this.logger.log(`✅ Código de pareamento solicitado: ${phoneNumber}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao solicitar código de pareamento:`, error.message);
                throw error;
            }
        });
    }
};
exports.WahaSessionService = WahaSessionService;
exports.WahaSessionService = WahaSessionService = WahaSessionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], WahaSessionService);
//# sourceMappingURL=waha-session.service.js.map