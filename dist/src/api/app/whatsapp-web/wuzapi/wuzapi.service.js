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
var WuzapiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiService = void 0;
const common_1 = require("@nestjs/common");
const wuzapi_api_service_1 = require("./services/wuzapi-api.service");
let WuzapiService = WuzapiService_1 = class WuzapiService {
    constructor(wuzapiApiService) {
        this.wuzapiApiService = wuzapiApiService;
        this.logger = new common_1.Logger(WuzapiService_1.name);
    }
    getApiService() {
        return this.wuzapiApiService;
    }
    isConfigured() {
        try {
            const baseUrl = this.wuzapiApiService.getAxiosInstance().defaults.baseURL;
            return !!baseUrl;
        }
        catch (error) {
            this.logger.error('Erro ao verificar configuração do WuzAPI:', error);
            return false;
        }
    }
    getConfiguration() {
        try {
            const baseUrl = this.wuzapiApiService.getAxiosInstance().defaults.baseURL || '';
            return {
                baseUrl,
                configured: !!baseUrl
            };
        }
        catch (error) {
            this.logger.error('Erro ao obter configuração do WuzAPI:', error);
            return {
                baseUrl: '',
                configured: false
            };
        }
    }
};
exports.WuzapiService = WuzapiService;
exports.WuzapiService = WuzapiService = WuzapiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wuzapi_api_service_1.WuzapiApiService])
], WuzapiService);
//# sourceMappingURL=wuzapi.service.js.map