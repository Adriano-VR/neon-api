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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiAdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wuzapi_admin_service_1 = require("./wuzapi-admin.service");
let WuzapiAdminController = class WuzapiAdminController {
    constructor(wuzapiAdminService) {
        this.wuzapiAdminService = wuzapiAdminService;
    }
    listUsers(adminToken) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiAdminService.listUsers(adminToken);
        });
    }
    createUser(adminToken, createUserDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiAdminService.createUser(adminToken, createUserDto);
        });
    }
    deleteUser(adminToken, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiAdminService.deleteUser(adminToken, userId);
        });
    }
    deleteUserFull(adminToken, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.wuzapiAdminService.deleteUserFull(adminToken, userId);
        });
    }
};
exports.WuzapiAdminController = WuzapiAdminController;
__decorate([
    (0, common_1.Get)('users'),
    (0, swagger_1.ApiOperation)({
        summary: 'Lista usuários',
        description: 'Retorna lista de usuários do sistema com status de conexão e outras informações'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de usuários retornada com sucesso',
    }),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WuzapiAdminController.prototype, "listUsers", null);
__decorate([
    (0, common_1.Post)('users'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({
        summary: 'Cria usuário',
        description: 'Adiciona um novo usuário ao banco de dados'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Usuário criado com sucesso',
    }),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WuzapiAdminController.prototype, "createUser", null);
__decorate([
    (0, common_1.Delete)('users/:id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Remove usuário',
        description: 'Remove um usuário do banco de dados'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID do usuário a ser removido',
        type: 'string'
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Usuário removido com sucesso'
    }),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WuzapiAdminController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Delete)('users/:id/full'),
    (0, swagger_1.ApiOperation)({
        summary: 'Remove usuário completamente',
        description: 'Remove usuário do banco, S3, faz logout e limpa da memória'
    }),
    (0, swagger_1.ApiHeader)({
        name: 'Authorization',
        description: 'Token de administrador',
        required: true
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID do usuário a ser removido completamente',
        type: 'string'
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Usuário removido completamente com sucesso'
    }),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WuzapiAdminController.prototype, "deleteUserFull", null);
exports.WuzapiAdminController = WuzapiAdminController = __decorate([
    (0, swagger_1.ApiTags)('WuzAPI Admin'),
    (0, common_1.Controller)('wuzapi/admin'),
    __metadata("design:paramtypes", [wuzapi_admin_service_1.WuzapiAdminService])
], WuzapiAdminController);
//# sourceMappingURL=wuzapi-admin.controller.js.map