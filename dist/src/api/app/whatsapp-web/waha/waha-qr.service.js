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
var WahaQrService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaQrService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const waha_config_1 = require("../../../../config/waha.config");
let WahaQrService = WahaQrService_1 = class WahaQrService {
    constructor() {
        this.logger = new common_1.Logger(WahaQrService_1.name);
        this.axiosInstance = axios_1.default.create({
            baseURL: waha_config_1.wahaConfig.baseUrl,
            timeout: waha_config_1.wahaConfig.timeout,
            headers: waha_config_1.wahaHeaders,
        });
        this.logger.log(`🚀 WahaQrService inicializado - URL: ${waha_config_1.wahaConfig.baseUrl}`);
    }
    startSession(sessionId, config) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                this.logger.log(`🚀 Iniciando sessão: ${sessionId}`);
                const startData = {
                    sessionId,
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
                            description: 'Sessão iniciada via API SuperSquad',
                            created_by: 'super-squad-backend',
                            created_at: new Date().toISOString(),
                        },
                    },
                };
                const response = yield this.axiosInstance.post(`/api/sessions/${sessionId}/start`, startData);
                this.logger.log(`✅ Sessão iniciada com sucesso: ${sessionId}`);
                return {
                    success: true,
                    sessionId,
                    session: response.data,
                    message: 'Sessão iniciada com sucesso',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao iniciar sessão ${sessionId}:`, error.message);
                if (axios_1.default.isAxiosError(error)) {
                    const status = (_a = error.response) === null || _a === void 0 ? void 0 : _a.status;
                    const data = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data;
                    if (status === 404) {
                        return {
                            success: false,
                            sessionId,
                            error: 'Sessão não encontrada',
                            message: 'A sessão especificada não existe no WAHA',
                        };
                    }
                    if (status === 409) {
                        return {
                            success: false,
                            sessionId,
                            error: 'Sessão já iniciada',
                            message: 'A sessão já está em execução',
                        };
                    }
                    return {
                        success: false,
                        sessionId,
                        error: (data === null || data === void 0 ? void 0 : data.message) || 'Erro desconhecido',
                        message: `Erro ${status}: ${(data === null || data === void 0 ? void 0 : data.message) || error.message}`,
                    };
                }
                return {
                    success: false,
                    sessionId,
                    error: error.message,
                    message: 'Erro interno ao iniciar sessão',
                };
            }
        });
    }
    generateQRCode(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                this.logger.log(`📱 Gerando QR Code para sessão: ${sessionId}`);
                const response = yield this.axiosInstance.get(`/api/${sessionId}/auth/qr`, {
                    headers: {
                        Accept: 'application/json',
                    },
                });
                this.logger.log(`✅ QR Code gerado com sucesso para sessão: ${sessionId}`);
                const dataUrl = `data:${response.data.mimetype};base64,${response.data.data}`;
                return {
                    success: true,
                    sessionId,
                    qrCode: dataUrl,
                    qrCodeUrl: undefined,
                    expiresAt: undefined,
                    message: 'QR Code gerado com sucesso',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao gerar QR Code para sessão ${sessionId}:`, error.message);
                if (axios_1.default.isAxiosError(error)) {
                    const status = (_a = error.response) === null || _a === void 0 ? void 0 : _a.status;
                    const data = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data;
                    if (status === 404) {
                        return {
                            success: false,
                            sessionId,
                            error: 'Sessão não encontrada',
                            message: 'A sessão especificada não existe no WAHA',
                        };
                    }
                    if (status === 400) {
                        return {
                            success: false,
                            sessionId,
                            error: 'Sessão já conectada',
                            message: 'A sessão já está conectada ao WhatsApp',
                        };
                    }
                    return {
                        success: false,
                        sessionId,
                        error: (data === null || data === void 0 ? void 0 : data.message) || 'Erro desconhecido',
                        message: `Erro ${status}: ${(data === null || data === void 0 ? void 0 : data.message) || error.message}`,
                    };
                }
                return {
                    success: false,
                    sessionId,
                    error: error.message,
                    message: 'Erro interno ao gerar QR Code',
                };
            }
        });
    }
    startSessionAndGenerateQR(sessionId, config) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🎯 Iniciando sessão e gerando QR Code: ${sessionId}`);
                const startResult = yield this.startSession(sessionId, config);
                if (!startResult.success) {
                    return {
                        success: false,
                        sessionId,
                        error: startResult.error,
                        message: startResult.message,
                    };
                }
                this.logger.log(`⏳ Aguardando inicialização da sessão...`);
                yield new Promise((resolve) => setTimeout(resolve, 3000));
                return yield this.generateQRCode(sessionId);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao iniciar sessão e gerar QR Code para ${sessionId}:`, error.message);
                return {
                    success: false,
                    sessionId,
                    error: error.message,
                    message: 'Erro interno ao iniciar sessão e gerar QR Code',
                };
            }
        });
    }
    needsQRCode(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🔍 Verificando se sessão ${sessionId} precisa de QR Code`);
                const response = yield this.axiosInstance.get(`/api/sessions/${sessionId}`);
                const status = response.data.status;
                const needsQR = status === 'STOPPED' || status === 'QR_CODE';
                this.logger.log(`📊 Status da sessão ${sessionId}: ${status} (precisa QR: ${needsQR})`);
                return {
                    sessionId,
                    needsQR,
                    status,
                    message: needsQR ? 'Sessão precisa de QR Code' : 'Sessão já conectada',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao verificar QR Code para sessão ${sessionId}:`, error.message);
                return {
                    sessionId,
                    needsQR: false,
                    status: 'ERROR',
                    error: error.message,
                    message: 'Erro ao verificar status da sessão',
                };
            }
        });
    }
    generateQRCodeIfNeeded(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🎯 Verificando se sessão ${sessionId} precisa de QR Code`);
                const qrNeeded = yield this.needsQRCode(sessionId);
                if (!qrNeeded.needsQR) {
                    return {
                        success: false,
                        sessionId,
                        error: 'QR Code não necessário',
                        message: `Sessão já está ${qrNeeded.status.toLowerCase()}`,
                        status: qrNeeded.status,
                    };
                }
                return yield this.generateQRCode(sessionId);
            }
            catch (error) {
                this.logger.error(`❌ Erro ao gerar QR Code condicional para sessão ${sessionId}:`, error.message);
                return {
                    success: false,
                    sessionId,
                    error: error.message,
                    message: 'Erro ao verificar necessidade de QR Code',
                };
            }
        });
    }
    waitForQRCode(sessionId_1) {
        return __awaiter(this, arguments, void 0, function* (sessionId, maxAttempts = 10, delayMs = 2000) {
            this.logger.log(`⏳ Aguardando QR Code para sessão ${sessionId} (max: ${maxAttempts} tentativas)`);
            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                    this.logger.log(`🔄 Tentativa ${attempt}/${maxAttempts} - Verificando QR Code`);
                    const qrResponse = yield this.generateQRCode(sessionId);
                    if (qrResponse.success) {
                        this.logger.log(`✅ QR Code obtido na tentativa ${attempt}`);
                        return qrResponse;
                    }
                    if (attempt < maxAttempts) {
                        this.logger.log(`⏳ Aguardando ${delayMs}ms antes da próxima tentativa...`);
                        yield new Promise((resolve) => setTimeout(resolve, delayMs));
                    }
                }
                catch (error) {
                    this.logger.warn(`⚠️ Erro na tentativa ${attempt}: ${error.message}`);
                    if (attempt < maxAttempts) {
                        yield new Promise((resolve) => setTimeout(resolve, delayMs));
                    }
                }
            }
            this.logger.error(`❌ QR Code não disponível após ${maxAttempts} tentativas`);
            return {
                success: false,
                sessionId,
                error: 'Timeout',
                message: `QR Code não ficou disponível após ${maxAttempts} tentativas`,
            };
        });
    }
    stopSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🛑 Parando sessão ${sessionId}`);
                yield this.axiosInstance.post(`/api/sessions/${sessionId}/stop`);
                return {
                    success: true,
                    message: 'Sessão parada com sucesso',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao parar sessão ${sessionId}:`, error.message);
                return {
                    success: false,
                    message: `Erro ao parar sessão: ${error.message}`,
                };
            }
        });
    }
    clearQRCode(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🧹 Limpando QR Code da sessão ${sessionId}`);
                return {
                    success: true,
                    message: 'QR Code será limpo automaticamente quando a sessão conectar',
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao limpar QR Code da sessão ${sessionId}:`, error.message);
                return {
                    success: false,
                    message: `Erro ao limpar QR Code: ${error.message}`,
                };
            }
        });
    }
};
exports.WahaQrService = WahaQrService;
exports.WahaQrService = WahaQrService = WahaQrService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], WahaQrService);
//# sourceMappingURL=waha-qr.service.js.map