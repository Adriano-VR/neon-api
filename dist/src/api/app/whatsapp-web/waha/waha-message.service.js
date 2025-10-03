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
var WahaMessageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaMessageService = void 0;
const common_1 = require("@nestjs/common");
const waha_config_1 = require("../../../../config/waha.config");
const axios_1 = require("axios");
let WahaMessageService = WahaMessageService_1 = class WahaMessageService {
    constructor() {
        this.logger = new common_1.Logger(WahaMessageService_1.name);
        this.axiosInstance = axios_1.default.create({
            baseURL: waha_config_1.wahaConfig.baseUrl,
            timeout: waha_config_1.wahaConfig.timeout,
            headers: waha_config_1.wahaHeaders,
        });
        this.logger.log(`🚀 WahaMessageService inicializado - URL: ${waha_config_1.wahaConfig.baseUrl}`);
    }
    sendTextMessage(sessionId, to, text, options) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Enviando mensagem de texto - Sessão: ${sessionId}, Para: ${to}`);
                const messageData = Object.assign({ chatId: `${to}@c.us`, text }, options);
                const response = yield this.axiosInstance.post(`/api/${sessionId}/send/text`, messageData);
                this.logger.log(`✅ Mensagem de texto enviada - ID: ${response.data.id}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao enviar mensagem de texto:`, error.message);
                throw error;
            }
        });
    }
    sendMediaMessage(sessionId, to, media, caption, options) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Enviando mensagem de mídia - Sessão: ${sessionId}, Para: ${to}, Tipo: ${media.type}`);
                const messageData = Object.assign({ chatId: `${to}@c.us`, media,
                    caption }, options);
                const response = yield this.axiosInstance.post(`/api/${sessionId}/send/media`, messageData);
                this.logger.log(`✅ Mensagem de mídia enviada - ID: ${response.data.id}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao enviar mensagem de mídia:`, error.message);
                throw error;
            }
        });
    }
    sendLocationMessage(sessionId, to, location, options) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Enviando mensagem de localização - Sessão: ${sessionId}, Para: ${to}`);
                const messageData = Object.assign({ chatId: `${to}@c.us`, location }, options);
                const response = yield this.axiosInstance.post(`/api/${sessionId}/send/location`, messageData);
                this.logger.log(`✅ Mensagem de localização enviada - ID: ${response.data.id}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao enviar mensagem de localização:`, error.message);
                throw error;
            }
        });
    }
    sendContactMessage(sessionId, to, contact, options) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Enviando mensagem de contato - Sessão: ${sessionId}, Para: ${to}`);
                const messageData = Object.assign({ chatId: `${to}@c.us`, contact }, options);
                const response = yield this.axiosInstance.post(`/api/${sessionId}/send/contact`, messageData);
                this.logger.log(`✅ Mensagem de contato enviada - ID: ${response.data.id}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao enviar mensagem de contato:`, error.message);
                throw error;
            }
        });
    }
    getMessages(sessionId_1, chatId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, chatId, options = {}) {
            var _a;
            try {
                this.logger.log(`🔄 Obtendo mensagens - Sessão: ${sessionId}, Chat: ${chatId}`);
                const params = new URLSearchParams({
                    chatId,
                    limit: (options.limit || 50).toString(),
                    offset: (options.offset || 0).toString(),
                });
                const response = yield this.axiosInstance.get(`/api/${sessionId}/messages?${params}`);
                this.logger.log(`✅ Mensagens obtidas - ${((_a = response.data.messages) === null || _a === void 0 ? void 0 : _a.length) || 0} mensagens`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter mensagens:`, error.message);
                throw error;
            }
        });
    }
    markMessagesAsRead(sessionId, chatId, messageIds) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Marcando mensagens como lidas - Sessão: ${sessionId}, Chat: ${chatId}`);
                const data = {
                    chatId,
                    messageIds: messageIds || [],
                };
                const response = yield this.axiosInstance.post(`/api/${sessionId}/messages/read`, data);
                this.logger.log(`✅ Mensagens marcadas como lidas`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao marcar mensagens como lidas:`, error.message);
                throw error;
            }
        });
    }
    sendTypingIndicator(sessionId_1, chatId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, chatId, duration = 5000) {
            try {
                this.logger.log(`🔄 Enviando indicador de digitação - Sessão: ${sessionId}, Chat: ${chatId}, Duração: ${duration}ms`);
                const data = {
                    chatId,
                    duration,
                };
                const response = yield this.axiosInstance.post(`/api/${sessionId}/messages/typing`, data);
                this.logger.log(`✅ Indicador de digitação enviado`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao enviar indicador de digitação:`, error.message);
                throw error;
            }
        });
    }
    sendMessage(sessionId, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Enviando mensagem genérica - Sessão: ${sessionId}`);
                const response = yield this.axiosInstance.post(`/api/${sessionId}/send`, messageData);
                this.logger.log(`✅ Mensagem enviada - ID: ${response.data.id}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao enviar mensagem:`, error.message);
                throw error;
            }
        });
    }
    getReceivedMessages(sessionId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, options = {}) {
            var _a;
            try {
                this.logger.log(`🔄 Obtendo mensagens recebidas - Sessão: ${sessionId}`);
                const params = new URLSearchParams({
                    limit: (options.limit || 50).toString(),
                    offset: (options.offset || 0).toString(),
                });
                if (options.fromMe !== undefined) {
                    params.append('fromMe', options.fromMe.toString());
                }
                const response = yield this.axiosInstance.get(`/api/${sessionId}/messages?${params}`);
                this.logger.log(`✅ Mensagens recebidas obtidas - ${((_a = response.data.messages) === null || _a === void 0 ? void 0 : _a.length) || 0} mensagens`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao obter mensagens recebidas:`, error.message);
                throw error;
            }
        });
    }
    resendMessage(sessionId, messageId, to) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Reenviando mensagem - Sessão: ${sessionId}, MessageId: ${messageId}, Para: ${to}`);
                const data = {
                    messageId,
                    to,
                };
                const response = yield this.axiosInstance.post(`/api/${sessionId}/messages/resend`, data);
                this.logger.log(`✅ Mensagem reenviada - ID: ${response.data.id}`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao reenviar mensagem:`, error.message);
                throw error;
            }
        });
    }
    deleteMessage(sessionId, messageId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 Deletando mensagem - Sessão: ${sessionId}, MessageId: ${messageId}`);
                const response = yield this.axiosInstance.delete(`/api/${sessionId}/messages/${messageId}`);
                this.logger.log(`✅ Mensagem deletada`);
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao deletar mensagem:`, error.message);
                throw error;
            }
        });
    }
};
exports.WahaMessageService = WahaMessageService;
exports.WahaMessageService = WahaMessageService = WahaMessageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], WahaMessageService);
//# sourceMappingURL=waha-message.service.js.map