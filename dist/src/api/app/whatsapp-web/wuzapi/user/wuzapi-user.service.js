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
var WuzapiUserService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiUserService = void 0;
const common_1 = require("@nestjs/common");
const wuzapi_api_service_1 = require("../services/wuzapi-api.service");
let WuzapiUserService = WuzapiUserService_1 = class WuzapiUserService {
    constructor(wuzapiApiService) {
        this.wuzapiApiService = wuzapiApiService;
        this.logger = new common_1.Logger(WuzapiUserService_1.name);
    }
    getUserInfo(userToken, checkData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Obtendo informações de usuários: ${checkData.Phone.join(', ')}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/user/info', checkData);
                this.logger.log('Informações de usuários obtidas com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    checkUsers(userToken, checkData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Verificando usuários: ${checkData.Phone.join(', ')}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/user/check', checkData);
                this.logger.log('Verificação de usuários concluída com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    setUserPresence(userToken, presenceData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Definindo presença: ${presenceData.type}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/user/presence', presenceData);
                this.logger.log('Presença definida com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getUserAvatar(userToken, avatarData) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Obtendo avatar do usuário: ${avatarData.Phone}`);
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.post('/user/avatar', avatarData);
                this.logger.log('Avatar obtido com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
    getContacts(userToken) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('Obtendo lista de contatos');
            this.wuzapiApiService.setAuthToken(userToken);
            try {
                const response = yield this.wuzapiApiService.get('/user/contacts');
                this.logger.log('Lista de contatos obtida com sucesso');
                return response;
            }
            finally {
                this.wuzapiApiService.clearAuthToken();
            }
        });
    }
};
exports.WuzapiUserService = WuzapiUserService;
exports.WuzapiUserService = WuzapiUserService = WuzapiUserService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wuzapi_api_service_1.WuzapiApiService])
], WuzapiUserService);
//# sourceMappingURL=wuzapi-user.service.js.map