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
var WuzapiChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiChatService = void 0;
const common_1 = require("@nestjs/common");
const dialog_service_1 = require("../../../../dialog/dialog.service");
const thread_service_1 = require("../../../../thread/thread.service");
const wuzapi_api_service_1 = require("../services/wuzapi-api.service");
let WuzapiChatService = WuzapiChatService_1 = class WuzapiChatService {
    constructor(wuzapiApiService, threadService, dialogService) {
        this.wuzapiApiService = wuzapiApiService;
        this.threadService = threadService;
        this.dialogService = dialogService;
        this.logger = new common_1.Logger(WuzapiChatService_1.name);
    }
    sendText(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando mensagem de texto para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            const thread = yield this.threadService.findOne(messageData.threadId);
            if (!thread) {
                throw new Error('Thread not found');
            }
            try {
                let response;
                let lastError;
                for (let attempt = 1; attempt <= 3; attempt++) {
                    try {
                        this.logger.log(`🔄 Tentativa ${attempt}/3 de envio de mensagem para: ${messageData.Phone}`);
                        response = yield this.wuzapiApiService.post('/chat/send/text', messageData);
                        this.logger.log(`✅ Mensagem enviada com sucesso na tentativa ${attempt}`);
                        break;
                    }
                    catch (error) {
                        lastError = error;
                        this.logger.warn(`⚠️ Tentativa ${attempt}/3 falhou: ${error.message}`);
                        if (attempt < 3) {
                            const delay = Math.pow(2, attempt) * 1000;
                            this.logger.log(`⏳ Aguardando ${delay}ms antes da próxima tentativa...`);
                            yield new Promise((resolve) => setTimeout(resolve, delay));
                        }
                    }
                }
                if (!response) {
                    throw lastError;
                }
                const dialog = yield this.createDialog({
                    contact: messageData.contact,
                    message: messageData.Body,
                    timestamp: response.data.Timestamp,
                    threadId: thread.id,
                    sender: messageData.sender,
                });
                return {
                    wuzapiResponse: response,
                    dialog: dialog,
                };
            }
            catch (error) {
                this.logger.error(`❌ Falha ao enviar mensagem após 3 tentativas: ${error.message}`);
                const dialog = yield this.createErrorDialog({
                    contact: messageData.contact,
                    message: messageData.Body,
                    timestamp: new Date().toISOString(),
                    threadId: thread.id,
                    sender: messageData.sender,
                    error: error.message || 'Erro ao enviar mensagem',
                });
                return {
                    wuzapiResponse: error,
                    dialog: dialog,
                };
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    editMessage(userToken, editData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Editando mensagem: ${editData.Id}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/edit', editData);
                this.logger.log('Mensagem editada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendImage(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando imagem para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/image', messageData);
                this.logger.log('Imagem enviada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendAudio(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando áudio para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/audio', messageData);
                this.logger.log('Áudio enviado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendVideo(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando vídeo para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/video', messageData);
                this.logger.log('Vídeo enviado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendDocument(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando documento para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/document', messageData);
                this.logger.log('Documento enviado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendSticker(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando sticker para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/sticker', messageData);
                this.logger.log('Sticker enviado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendLocation(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando localização para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/location', messageData);
                this.logger.log('Localização enviada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendContact(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando contato para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/contact', messageData);
                this.logger.log('Contato enviado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendTemplate(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando template para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/template', messageData);
                this.logger.log('Template enviado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendButtons(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando botões para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/buttons', messageData);
                this.logger.log('Botões enviados com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendList(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando lista para: ${messageData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/list', messageData);
                this.logger.log('Lista enviada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    sendPoll(userToken, messageData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Enviando enquete para grupo: ${messageData.Group}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/send/poll', messageData);
                this.logger.log('Enquete enviada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    deleteMessage(userToken, deleteData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Deletando mensagem: ${deleteData.Id}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/delete', deleteData);
                this.logger.log('Mensagem deletada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    markAsRead(userToken, markData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Marcando mensagens como lidas: ${markData.Id.length} mensagens`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/markread', markData);
                this.logger.log('Mensagens marcadas como lidas com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    reactToMessage(userToken, reactionData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Reagindo à mensagem: ${reactionData.Id}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/react', reactionData);
                this.logger.log('Reação enviada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    downloadImage(userToken, downloadData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Baixando imagem de mensagem');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/downloadimage', downloadData);
                this.logger.log('Imagem baixada com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    downloadVideo(userToken, downloadData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Baixando vídeo de mensagem');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/downloadvideo', downloadData);
                this.logger.log('Vídeo baixado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    downloadDocument(userToken, downloadData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Baixando documento de mensagem');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/downloaddocument', downloadData);
                this.logger.log('Documento baixado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setChatPresence(userToken, presenceData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Definindo presença do chat: ${presenceData.State}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/presence', presenceData);
                this.logger.log('Presença do chat definida com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    createDialog(_a) {
        return __awaiter(this, arguments, void 0, function* ({ contact, message, timestamp, threadId, sender, }) {
            const data = {
                sender: sender,
                destination: {
                    entity: 'CONTACT',
                    identifier: contact.id,
                    app: 'WHATSAPP_WEB',
                },
                content: {
                    type: 'TEXT',
                    payload: {
                        text: message,
                    },
                },
                metadata: {},
                timestamp: timestamp,
            };
            try {
                const result = yield this.dialogService.create({
                    threadId: threadId,
                    content: data.content,
                    sender: data.sender,
                    destination: data.destination,
                    metadata: data.metadata,
                });
                return result;
            }
            catch (error) {
                this.logger.error('Erro ao criar dialog:', error);
                throw error;
            }
        });
    }
    createErrorDialog(_a) {
        return __awaiter(this, arguments, void 0, function* ({ contact, message, timestamp, threadId, sender, error, }) {
            const data = {
                sender: sender,
                destination: {
                    entity: 'CONTACT',
                    identifier: contact.id,
                    app: 'WHATSAPP_WEB',
                },
                content: {
                    type: 'TEXT',
                    payload: {
                        text: `Erro ao enviar mensagem: ${message}`,
                    },
                },
                metadata: {
                    status: 'ERROR',
                    error: error,
                },
                timestamp: timestamp,
            };
            try {
                const result = yield this.dialogService.create({
                    threadId: threadId,
                    content: data.content,
                    sender: data.sender,
                    destination: data.destination,
                    metadata: data.metadata,
                });
                return result;
            }
            catch (error) {
                this.logger.error('Erro ao criar dialog:', error);
                throw error;
            }
        });
    }
    downloadAudio(userToken, downloadData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Baixando áudio de mensagem');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/chat/downloadaudio', downloadData);
                this.logger.log('Áudio baixado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
};
exports.WuzapiChatService = WuzapiChatService;
exports.WuzapiChatService = WuzapiChatService = WuzapiChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wuzapi_api_service_1.WuzapiApiService,
        thread_service_1.ThreadService,
        dialog_service_1.DialogService])
], WuzapiChatService);
//# sourceMappingURL=wuzapi-chat.service.js.map