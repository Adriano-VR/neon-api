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
var WuzapiApiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiApiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("axios");
let WuzapiApiService = WuzapiApiService_1 = class WuzapiApiService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(WuzapiApiService_1.name);
        const wuzapiUrl = this.configService.get('WUZAPI_URL');
        const wuzapiAdminToken = this.configService.get('WUZAPI_ADMIN_TOKEN');
        if (!wuzapiUrl) {
            throw new Error('WUZAPI_URL environment variable is not defined');
        }
        if (!wuzapiAdminToken) {
            throw new Error('WUZAPI_ADMIN_TOKEN environment variable is not defined');
        }
        this.baseUrl = wuzapiUrl;
        this.adminToken = wuzapiAdminToken;
        this.axiosInstance = axios_1.default.create({
            baseURL: this.baseUrl,
            timeout: 60000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
        this.setupInterceptors();
    }
    setupInterceptors() {
        this.axiosInstance.interceptors.request.use((config) => {
            var _a;
            this.logger.debug(`Making ${(_a = config.method) === null || _a === void 0 ? void 0 : _a.toUpperCase()} request to ${config.url}`);
            return config;
        }, (error) => {
            this.logger.error('Request interceptor error:', error);
            return Promise.reject(error);
        });
        this.axiosInstance.interceptors.response.use((response) => {
            this.logger.debug(`Response received: ${response.status} ${response.statusText}`);
            return response;
        }, (error) => {
            var _a, _b, _c, _d;
            this.logger.error('Response error:', {
                status: (_a = error.response) === null || _a === void 0 ? void 0 : _a.status,
                statusText: (_b = error.response) === null || _b === void 0 ? void 0 : _b.statusText,
                data: (_c = error.response) === null || _c === void 0 ? void 0 : _c.data,
                url: (_d = error.config) === null || _d === void 0 ? void 0 : _d.url,
            });
            return Promise.reject(error);
        });
    }
    get(url, config) {
        return __awaiter(this, void 0, void 0, function* () {
            const response = yield this.axiosInstance.get(url, config);
            return response.data;
        });
    }
    post(url, data, config) {
        return __awaiter(this, void 0, void 0, function* () {
            const response = yield this.axiosInstance.post(url, data, config);
            return response.data;
        });
    }
    put(url, data, config) {
        return __awaiter(this, void 0, void 0, function* () {
            const response = yield this.axiosInstance.put(url, data, config);
            return response.data;
        });
    }
    delete(url, config) {
        return __awaiter(this, void 0, void 0, function* () {
            const response = yield this.axiosInstance.delete(url, config);
            return response.data;
        });
    }
    setAuthToken(token) {
        console.log('setando o token...', token);
        this.axiosInstance.defaults.headers.common['token'] = token;
    }
    setAdminToken(token) {
        this.axiosInstance.defaults.headers.common['authorization'] =
            this.adminToken;
    }
    clearAuthToken() {
        delete this.axiosInstance.defaults.headers.common['token'];
    }
    clearAdminToken() {
        delete this.axiosInstance.defaults.headers.common['authorization'];
    }
    getAxiosInstance() {
        return this.axiosInstance;
    }
};
exports.WuzapiApiService = WuzapiApiService;
exports.WuzapiApiService = WuzapiApiService = WuzapiApiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], WuzapiApiService);
//# sourceMappingURL=wuzapi-api.service.js.map