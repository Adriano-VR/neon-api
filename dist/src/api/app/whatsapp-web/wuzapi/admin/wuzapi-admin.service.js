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
var WuzapiAdminService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiAdminService = void 0;
const common_1 = require("@nestjs/common");
const wuzapi_api_service_1 = require("../services/wuzapi-api.service");
let WuzapiAdminService = WuzapiAdminService_1 = class WuzapiAdminService {
    constructor(wuzapiApiService) {
        this.wuzapiApiService = wuzapiApiService;
        this.logger = new common_1.Logger(WuzapiAdminService_1.name);
    }
    listUsers(adminToken) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log('Listando usuários do sistema');
            this.wuzapiApiService.setAdminToken(adminToken);
            try {
                const response = yield this.wuzapiApiService.get('/admin/users');
                this.logger.log(`Listados ${((_a = response.data) === null || _a === void 0 ? void 0 : _a.length) || 0} usuários`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAdminToken();
            }
        });
    }
    createUser(adminToken, userData) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.logger.log(`Criando usuário: ${userData.name}`);
            this.wuzapiApiService.setAdminToken("{\"value\":\"1234ABCD\",\"expiry\":1757554253092}");
            try {
                const response = yield this.wuzapiApiService.post('/admin/users', userData);
                this.logger.log(`Usuário criado com sucesso: ${(_a = response.data) === null || _a === void 0 ? void 0 : _a.id}`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAdminToken();
            }
        });
    }
    deleteUser(adminToken, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Removendo usuário: ${userId}`);
            this.wuzapiApiService.setAdminToken("{\"value\":\"1234ABCD\",\"expiry\":1757554253092}");
            try {
                const response = yield this.wuzapiApiService.delete(`/admin/users/${userId}`);
                this.logger.log(`Usuário removido com sucesso: ${userId}`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAdminToken();
            }
        });
    }
    deleteUserFull(adminToken, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`Removendo usuário completamente: ${userId}`);
            this.wuzapiApiService.setAdminToken(adminToken);
            try {
                const response = yield this.wuzapiApiService.delete(`/admin/users/${userId}/full`);
                this.logger.log(`Usuário removido completamente: ${userId}`);
                return response;
            }
            finally {
                this.wuzapiApiService.clearAdminToken();
            }
        });
    }
};
exports.WuzapiAdminService = WuzapiAdminService;
exports.WuzapiAdminService = WuzapiAdminService = WuzapiAdminService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wuzapi_api_service_1.WuzapiApiService])
], WuzapiAdminService);
//# sourceMappingURL=wuzapi-admin.service.js.map