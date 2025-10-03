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
var WuzapiSessionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiSessionService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const wuzapi_api_service_1 = require("../services/wuzapi-api.service");
let WuzapiSessionService = WuzapiSessionService_1 = class WuzapiSessionService {
    constructor(wuzapiApiService) {
        this.wuzapiApiService = wuzapiApiService;
        this.logger = new common_1.Logger(WuzapiSessionService_1.name);
    }
    connect(userToken, connectData) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            this.logger.log('Conectando ao servidor WhatsApp');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/session/connect', connectData);
                this.logger.log('Conectado ao WhatsApp com sucesso');
                return response;
            }
            catch (error) {
                if (error instanceof axios_1.AxiosError) {
                    if (((_a = error.response) === null || _a === void 0 ? void 0 : _a.status) === 500 && ((_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.error) === 'already connected') {
                        throw new common_1.InternalServerErrorException((_e = (_d = error.response) === null || _d === void 0 ? void 0 : _d.data) === null || _e === void 0 ? void 0 : _e.error);
                    }
                }
                throw error;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    disconnect(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Desconectando do servidor WhatsApp');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/session/disconnect');
                this.logger.log('Desconectado do WhatsApp com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    logout(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Fazendo logout do WhatsApp');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/session/logout');
                this.logger.log('Logout realizado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getStatus(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.logger.log('Verificando status da sessão');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get('/session/status');
                this.logger.log(`Status: Connected=${(_a = response.data) === null || _a === void 0 ? void 0 : _a.connected}, LoggedIn=${(_b = response.data) === null || _b === void 0 ? void 0 : _b.loggedIn}`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getPairPhone(userToken, pairData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Obtendo código de pareamento para: ${pairData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/session/pairphone', pairData);
                this.logger.log('Código de pareamento obtido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getQrCode(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Obtendo QR Code para escaneamento');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get('/session/qr');
                this.logger.log('QR Code obtido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setProxy(userToken, proxyConfig) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Configurando proxy: ${proxyConfig.proxy_url}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/session/proxy', proxyConfig);
                this.logger.log('Proxy configurado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setS3Config(userToken, s3Config) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Configurando S3: enabled=${s3Config.enabled}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/session/s3/config', s3Config);
                this.logger.log('Configuração S3 salva com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getS3Config(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Obtendo configuração S3 atual');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get('/session/s3/config');
                this.logger.log('Configuração S3 obtida com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    deleteS3Config(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Removendo configuração S3');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.delete('/session/s3/config');
                this.logger.log('Configuração S3 removida com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    testS3Connection(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Testando conexão S3');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/session/s3/test');
                this.logger.log('Teste de conexão S3 realizado com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
};
exports.WuzapiSessionService = WuzapiSessionService;
exports.WuzapiSessionService = WuzapiSessionService = WuzapiSessionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wuzapi_api_service_1.WuzapiApiService])
], WuzapiSessionService);
//# sourceMappingURL=wuzapi-session.service.js.map