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
exports.ProviderController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const provider_service_1 = require("./provider.service");
const provider_dto_1 = require("./dto/provider.dto");
let ProviderController = class ProviderController {
    constructor(providerService) {
        this.providerService = providerService;
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ProviderController - Recebendo requisição para listar providers');
            console.log('📋 ProviderController - Query recebida:', query);
            const result = yield this.providerService.findAll(query);
            console.log('✅ ProviderController - Providers encontrados:', result);
            return result;
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 ProviderController - Contando providers');
            return { count: yield this.providerService.count(query) };
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProviderController - Buscando provider por ID:', id);
            const result = yield this.providerService.findOne(id);
            console.log('✅ ProviderController - Provider encontrado:', result);
            return result;
        });
    }
    create(createProviderDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('➕ ProviderController - Criando novo provider');
            console.log('📝 ProviderController - Dados recebidos:', createProviderDto);
            const result = yield this.providerService.create(createProviderDto);
            console.log('✅ ProviderController - Provider criado:', result);
            return result;
        });
    }
    update(id, updateProviderDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 ProviderController - Atualizando provider:', id);
            console.log('📝 ProviderController - Dados recebidos:', updateProviderDto);
            const result = yield this.providerService.update(id, updateProviderDto);
            console.log('✅ ProviderController - Provider atualizado:', result);
            return result;
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ ProviderController - Deletando provider:', id);
            const result = yield this.providerService.remove(id);
            console.log('✅ ProviderController - Provider deletado:', result);
            return result;
        });
    }
};
exports.ProviderController = ProviderController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [provider_dto_1.CreateProviderDto]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, provider_dto_1.UpdateProviderDto]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "remove", null);
exports.ProviderController = ProviderController = __decorate([
    (0, common_1.Controller)('providers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [provider_service_1.ProviderService])
], ProviderController);
//# sourceMappingURL=provider.controller.js.map