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
var WahaIntegrationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaIntegrationService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const waha_config_1 = require("../../../../config/waha.config");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const waha_qr_service_1 = require("./waha-qr.service");
let WahaIntegrationService = WahaIntegrationService_1 = class WahaIntegrationService {
    constructor(prisma, wahaQrService) {
        this.prisma = prisma;
        this.wahaQrService = wahaQrService;
        this.logger = new common_1.Logger(WahaIntegrationService_1.name);
        this.wahaBaseUrl = waha_config_1.wahaConfig.baseUrl;
        this.wahaApiKey = waha_config_1.wahaConfig.apiKey;
        this.logger.log(`🚀 WahaIntegrationService inicializado - URL: ${this.wahaBaseUrl}`);
        this.logger.log(`🔑 WahaIntegrationService - API Key: ${this.wahaApiKey.substring(0, 20)}...`);
        this.logger.log(`📝 WahaIntegrationService - Headers: ${JSON.stringify(waha_config_1.wahaHeaders)}`);
    }
    getAllSessions(credentialId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔄 getAllSessions chamado para credentialId: ${credentialId}`);
                const credential = yield this.verifyIntegrationAccess(credentialId, userId);
                this.logger.log(`⚠️ Modelo WhatsAppSession removido - retornando array vazio`);
                return [];
            }
            catch (error) {
                this.logger.error(`❌ Erro em getAllSessions:`, error.message);
                throw error;
            }
        });
    }
    createSession(credentialId, name, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 createSession chamado - credentialId: ${credentialId}, name: ${name}`);
            try {
                yield this.verifyIntegrationAccess(credentialId, userId);
                const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                const wahaResponse = yield this.createWahaSession(sessionId, name);
                this.logger.log(`✅ Sessão criada no WAHA:`, wahaResponse);
                const mappedStatus = this.mapWahaStatus(wahaResponse.session.status);
                this.logger.log(`✅ Status mapeado: ${mappedStatus}`);
                const dbSession = {
                    id: sessionId,
                    sessionId: sessionId,
                    name: wahaResponse.session.name || name,
                    credentialId: credentialId,
                    isActive: true,
                    status: mappedStatus,
                    me: wahaResponse.session.me || null,
                    assignedWorker: wahaResponse.session.assignedWorker || '',
                    config: wahaResponse.session.config || null,
                    credentialsWaha: wahaResponse.session.credentials || null,
                    engine: wahaResponse.session.engine || null,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                this.logger.log(`✅ Sessão mock criada:`, dbSession);
                this.logger.log(`🔄 Inicializando sessão automaticamente...`);
                try {
                    yield this.startWahaSession(sessionId);
                    this.logger.log(`✅ Sessão inicializada automaticamente`);
                }
                catch (startError) {
                    this.logger.warn(`⚠️ Erro ao inicializar sessão automaticamente:`, startError.message);
                }
                const result = {
                    id: dbSession.id,
                    sessionId: dbSession.sessionId,
                    name: dbSession.name,
                    status: dbSession.status,
                    isActive: dbSession.isActive,
                    me: dbSession.me,
                    assignedWorker: dbSession.assignedWorker,
                    config: dbSession.config,
                    credentialsWaha: dbSession.credentialsWaha,
                    engine: dbSession.engine,
                    createdAt: dbSession.createdAt,
                    updatedAt: dbSession.updatedAt,
                };
                this.logger.log(`✅ createSession concluído:`, result);
                return result;
            }
            catch (error) {
                this.logger.error(`❌ Erro em createSession:`, error.message);
                throw error;
            }
        });
    }
    deleteSession(sessionId, credentialId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 deleteSession chamado - sessionId: ${sessionId}, credentialId: ${credentialId}`);
            try {
                yield this.verifyIntegrationAccess(credentialId, userId);
                const dbSession = {
                    id: sessionId,
                    sessionId: sessionId,
                    credentialId: credentialId,
                    name: 'Mock Session',
                    status: 'CONNECTED',
                    isActive: true,
                };
                this.logger.log(`📱 Usando sessão mock:`, dbSession);
                if (dbSession.sessionId) {
                    try {
                        yield this.deleteWahaSession(dbSession.sessionId);
                        this.logger.log(`✅ Sessão deletada do WAHA: ${dbSession.sessionId}`);
                    }
                    catch (wahaError) {
                        this.logger.warn(`⚠️ Erro ao deletar do WAHA:`, wahaError.message);
                    }
                }
                this.logger.log(`🗑️ Simulando deleção da sessão ${sessionId}`);
                this.logger.log(`✅ deleteSession concluído`);
                return { success: true, message: 'Sessão deletada com sucesso' };
            }
            catch (error) {
                this.logger.error(`❌ Erro em deleteSession:`, error.message);
                throw error;
            }
        });
    }
    toggleSessionStatus(sessionId, credentialId, isActive, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 toggleSessionStatus chamado - sessionId: ${sessionId}, isActive: ${isActive}`);
            try {
                yield this.verifyIntegrationAccess(credentialId, userId);
                const dbSession = {
                    id: sessionId,
                    sessionId: sessionId,
                    credentialId: credentialId,
                    name: 'Mock Session',
                    status: 'CONNECTED',
                    isActive: !isActive,
                };
                this.logger.log(`📱 Sessão mock encontrada:`, dbSession);
                const updatedSession = dbSession;
                this.logger.log(`✅ toggleSessionStatus concluído`);
                return {
                    success: true,
                    session: updatedSession,
                    message: `Sessão ${isActive ? 'ativada' : 'desativada'} com sucesso`,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro em toggleSessionStatus:`, error.message);
                throw error;
            }
        });
    }
    getSessionStatus(sessionId, credentialId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 getSessionStatus chamado - sessionId: ${sessionId}`);
            try {
                yield this.verifyIntegrationAccess(credentialId, userId);
                const dbSession = {
                    id: sessionId,
                    sessionId: sessionId,
                    credentialId: credentialId,
                    name: 'Mock Session',
                    status: 'CONNECTED',
                    isActive: true,
                    phoneNumber: '5511999999999',
                    workspaceId: 'mock-workspace-id',
                };
                this.logger.log(`📱 Sessão mock encontrada:`, dbSession);
                const wahaStatus = yield this.getWahaSessionStatus(sessionId);
                const mappedStatus = this.mapWahaStatus(wahaStatus.status);
                const result = {
                    success: true,
                    session: {
                        sessionId: dbSession.sessionId,
                        name: dbSession.name,
                        status: mappedStatus,
                        isActive: dbSession.isActive,
                        phoneNumber: dbSession.phoneNumber,
                        workspaceId: dbSession.workspaceId,
                    },
                    display: {
                        status: mappedStatus,
                        message: this.getStatusMessage(mappedStatus),
                        color: this.getStatusColor(mappedStatus),
                        canActivate: !dbSession.isActive,
                        canDeactivate: dbSession.isActive,
                    },
                    workspace: {
                        workspaceId: dbSession.workspaceId,
                        hasOtherActiveSessions: false,
                        otherActiveSessionCount: 0,
                    },
                };
                this.logger.log(`✅ getSessionStatus concluído:`, result);
                return result;
            }
            catch (error) {
                this.logger.error(`❌ Erro em getSessionStatus:`, error.message);
                throw error;
            }
        });
    }
    getSessionDetails(sessionId, credentialId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 getSessionDetails chamado - sessionId: ${sessionId}`);
            try {
                yield this.verifyIntegrationAccess(credentialId, userId);
                const dbSession = {
                    id: sessionId,
                    sessionId: sessionId,
                    credentialId: credentialId,
                    name: 'Mock Session',
                    status: 'CONNECTED',
                    isActive: true,
                    phoneNumber: '5511999999999',
                    workspaceId: 'mock-workspace-id',
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                this.logger.log(`📱 Sessão mock encontrada:`, dbSession);
                const result = {
                    sessionId: dbSession.sessionId,
                    name: dbSession.name,
                    isActive: dbSession.isActive,
                    status: dbSession.status,
                    phoneNumber: dbSession.phoneNumber,
                    workspaceId: dbSession.workspaceId,
                    createdAt: dbSession.createdAt,
                    updatedAt: dbSession.updatedAt,
                };
                this.logger.log(`✅ getSessionDetails concluído:`, result);
                return result;
            }
            catch (error) {
                this.logger.error(`❌ Erro em getSessionDetails:`, error.message);
                throw error;
            }
        });
    }
    verifyIntegrationAccess(credentialId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!userId) {
                throw new common_1.ForbiddenException('Usuário não autenticado');
            }
            const credential = yield this.prisma.credential.findFirst({
                where: {
                    id: credentialId,
                    workspace: {
                        members: {
                            some: {
                                profileId: userId,
                            },
                        },
                    },
                },
                include: {
                    workspace: true,
                },
            });
            if (!credential) {
                throw new common_1.ForbiddenException('Integração não encontrada ou sem permissão');
            }
            return credential;
        });
    }
    mapWahaStatus(wahaStatus) {
        const statusMap = {
            'STARTING': 'CONNECTING',
            'SCAN_QR_CODE': 'QR_READY',
            'WORKING': 'CONNECTED',
            'FAILED': 'DISCONNECTED',
            'STOPPED': 'DISCONNECTED',
        };
        return statusMap[wahaStatus] || 'DISCONNECTED';
    }
    getStatusMessage(status) {
        const messages = {
            'CONNECTED': 'WhatsApp conectado',
            'CONNECTING': 'Conectando...',
            'QR_READY': 'Aguardando leitura do QR Code',
            'DISCONNECTED': 'WhatsApp desconectado',
            'INACTIVE': 'Sessão inativa',
        };
        return messages[status] || 'Status desconhecido';
    }
    getStatusColor(status) {
        const colors = {
            'CONNECTED': 'green',
            'CONNECTING': 'yellow',
            'QR_READY': 'blue',
            'DISCONNECTED': 'red',
            'INACTIVE': 'orange',
        };
        return colors[status] || 'gray';
    }
    createWahaSession(sessionId, name) {
        return __awaiter(this, void 0, void 0, function* () {
            const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}`;
            const data = { name };
            this.logger.log(`🔄 Criando sessão no WAHA: ${url}`, data);
            const response = yield axios_1.default.post(url, data, {
                headers: waha_config_1.wahaHeaders,
            });
            this.logger.log(`✅ Sessão criada no WAHA:`, response.data);
            return response.data;
        });
    }
    startWahaSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}/start`;
            this.logger.log(`🔄 Iniciando sessão no WAHA: ${url}`);
            const response = yield axios_1.default.post(url, {}, {
                headers: waha_config_1.wahaHeaders,
            });
            this.logger.log(`✅ Sessão iniciada no WAHA:`, response.data);
            return response.data;
        });
    }
    stopWahaSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}/stop`;
            this.logger.log(`🔄 Parando sessão no WAHA: ${url}`);
            const response = yield axios_1.default.post(url, {}, {
                headers: waha_config_1.wahaHeaders,
            });
            this.logger.log(`✅ Sessão parada no WAHA:`, response.data);
            return response.data;
        });
    }
    deleteWahaSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}`;
            this.logger.log(`🔄 Deletando sessão no WAHA: ${url}`);
            const response = yield axios_1.default.delete(url, {
                headers: waha_config_1.wahaHeaders,
            });
            this.logger.log(`✅ Sessão deletada no WAHA:`, response.data);
            return response.data;
        });
    }
    getWahaSessionStatus(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}`;
            this.logger.log(`🔄 Obtendo status da sessão no WAHA: ${url}`);
            const response = yield axios_1.default.get(url, {
                headers: waha_config_1.wahaHeaders,
            });
            this.logger.log(`✅ Status obtido do WAHA:`, response.data);
            return response.data;
        });
    }
    getSessionQrCode(sessionId, credentialId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 getSessionQrCode chamado - sessionId: ${sessionId}`);
            try {
                yield this.verifyIntegrationAccess(credentialId, userId);
                const qrResponse = yield this.wahaQrService.generateQRCode(sessionId);
                this.logger.log(`✅ getSessionQrCode concluído`);
                return qrResponse;
            }
            catch (error) {
                this.logger.error(`❌ Erro em getSessionQrCode:`, error.message);
                throw error;
            }
        });
    }
    sendMessage(sessionId, to, message, credentialId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔄 sendMessage chamado - sessionId: ${sessionId}, to: ${to}`);
            try {
                yield this.verifyIntegrationAccess(credentialId, userId);
                const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}/send`;
                const data = {
                    to: `${to}@s.whatsapp.net`,
                    text: message,
                };
                this.logger.log(`🔄 Enviando mensagem via WAHA: ${url}`, data);
                const response = yield axios_1.default.post(url, data, {
                    headers: waha_config_1.wahaHeaders,
                });
                this.logger.log(`✅ Mensagem enviada via WAHA:`, response.data);
                return {
                    success: true,
                    messageId: response.data.id || 'unknown',
                    to,
                    message,
                    timestamp: new Date(),
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro em sendMessage:`, error.message);
                throw error;
            }
        });
    }
};
exports.WahaIntegrationService = WahaIntegrationService;
exports.WahaIntegrationService = WahaIntegrationService = WahaIntegrationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        waha_qr_service_1.WahaQrService])
], WahaIntegrationService);
//# sourceMappingURL=waha-credential.service.js.map