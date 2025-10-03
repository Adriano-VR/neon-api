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
var WahaQrController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaQrController = void 0;
const common_1 = require("@nestjs/common");
const waha_qr_service_1 = require("./waha-qr.service");
let WahaQrController = WahaQrController_1 = class WahaQrController {
    constructor(wahaQrService) {
        this.wahaQrService = wahaQrService;
        this.logger = new common_1.Logger(WahaQrController_1.name);
    }
    startSession(sessionId, config) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🚀 Endpoint: Iniciando sessão ${sessionId}`);
            const result = yield this.wahaQrService.startSession(sessionId, config);
            this.logger.log(`📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`);
            return result;
        });
    }
    startSessionAndGenerateQR(sessionId, config) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🎯 Endpoint: Iniciando sessão e gerando QR Code para ${sessionId}`);
            const result = yield this.wahaQrService.startSessionAndGenerateQR(sessionId, config);
            this.logger.log(`📊 Resultado: ${result.success ? 'QR Gerado' : 'Erro'} - ${result.message}`);
            return result;
        });
    }
    generateQRCode(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`📱 Endpoint: Gerando QR Code para sessão ${sessionId}`);
            const result = yield this.wahaQrService.generateQRCode(sessionId);
            this.logger.log(`📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`);
            return result;
        });
    }
    checkQRCodeNeeded(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔍 Endpoint: Verificando se sessão ${sessionId} precisa de QR Code`);
            const result = yield this.wahaQrService.needsQRCode(sessionId);
            this.logger.log(`📊 Resultado: ${result.needsQR ? 'Precisa QR' : 'Não precisa QR'} - Status: ${result.status}`);
            return result;
        });
    }
    generateQRCodeIfNeeded(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🎯 Endpoint: Gerando QR Code condicional para sessão ${sessionId}`);
            const result = yield this.wahaQrService.generateQRCodeIfNeeded(sessionId);
            this.logger.log(`📊 Resultado: ${result.success ? 'QR Gerado' : 'Não necessário'} - ${result.message}`);
            return result;
        });
    }
    waitForQRCode(sessionId, maxAttempts, delayMs) {
        return __awaiter(this, void 0, void 0, function* () {
            const maxAttemptsNum = maxAttempts ? parseInt(maxAttempts, 10) : 10;
            const delayMsNum = delayMs ? parseInt(delayMs, 10) : 2000;
            this.logger.log(`⏳ Endpoint: Aguardando QR Code para sessão ${sessionId} (max: ${maxAttemptsNum}, delay: ${delayMsNum}ms)`);
            const result = yield this.wahaQrService.waitForQRCode(sessionId, maxAttemptsNum, delayMsNum);
            this.logger.log(`📊 Resultado: ${result.success ? 'QR Obtido' : 'Timeout'} - ${result.message}`);
            return result;
        });
    }
    stopSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🛑 Endpoint: Parando sessão ${sessionId}`);
            const result = yield this.wahaQrService.stopSession(sessionId);
            this.logger.log(`📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`);
            return result;
        });
    }
    clearQRCode(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🧹 Endpoint: Limpando QR Code da sessão ${sessionId}`);
            const result = yield this.wahaQrService.clearQRCode(sessionId);
            this.logger.log(`📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`);
            return result;
        });
    }
    healthCheck() {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🏥 Endpoint: Health check do WahaQrService`);
            return {
                status: 'healthy',
                service: 'WahaQrService',
                timestamp: new Date().toISOString(),
            };
        });
    }
};
exports.WahaQrController = WahaQrController;
__decorate([
    (0, common_1.Post)(':sessionId/start'),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "startSession", null);
__decorate([
    (0, common_1.Post)(':sessionId/start-and-qr'),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "startSessionAndGenerateQR", null);
__decorate([
    (0, common_1.Get)(':sessionId'),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "generateQRCode", null);
__decorate([
    (0, common_1.Get)(':sessionId/check'),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "checkQRCodeNeeded", null);
__decorate([
    (0, common_1.Post)(':sessionId/generate-if-needed'),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "generateQRCodeIfNeeded", null);
__decorate([
    (0, common_1.Post)(':sessionId/wait'),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Query)('maxAttempts')),
    __param(2, (0, common_1.Query)('delayMs')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "waitForQRCode", null);
__decorate([
    (0, common_1.Post)(':sessionId/stop'),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "stopSession", null);
__decorate([
    (0, common_1.Post)(':sessionId/clear'),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "clearQRCode", null);
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WahaQrController.prototype, "healthCheck", null);
exports.WahaQrController = WahaQrController = WahaQrController_1 = __decorate([
    (0, common_1.Controller)('api/apps/waha/qr'),
    __metadata("design:paramtypes", [waha_qr_service_1.WahaQrService])
], WahaQrController);
//# sourceMappingURL=waha-qr.controller.js.map