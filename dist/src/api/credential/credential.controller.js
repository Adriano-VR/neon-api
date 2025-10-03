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
exports.CredentialController = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const credential_service_1 = require("./credential.service");
const create_credential_1 = require("./dto/create-credential");
const params_credential_1 = require("./dto/params-credential");
const update_credential_1 = require("./dto/update-credential");
let CredentialController = class CredentialController {
    constructor(credentialService) {
        this.credentialService = credentialService;
    }
    handleValidationError(error) {
        if (error instanceof zod_1.ZodError) {
            throw new common_1.BadRequestException({
                message: 'Dados de entrada inválidos',
                errors: error.errors.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
        }
        throw error;
    }
    create(body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🚀 CredentialController - Recebendo requisição para criar credencial');
                console.log('📋 CredentialController - Body recebido:', body);
                const validatedData = create_credential_1.CreateCredentialSchema.parse(body);
                console.log('✅ CredentialController - Dados validados:', validatedData);
                console.log('🚀 CredentialController - Chamando service para criar credencial');
                const result = yield this.credentialService.create(validatedData);
                console.log('✅ CredentialController - Credencial criada com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ CredentialController - Erro ao criar credencial:', error);
                this.handleValidationError(error);
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.credentialService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.credentialService.count(query) };
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_credential_1.CredentialIdSchema.parse(params);
                return this.credentialService.findOne(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findByUuid(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_credential_1.CredentialUuidSchema.parse(params);
                return this.credentialService.findByUuid(validatedParams.uuid);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body, include) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🚀 CredentialController - Recebendo requisição de atualização');
                console.log('📦 CredentialController - Params:', params);
                console.log('📦 CredentialController - Body:', body);
                console.log('📦 CredentialController - Query include:', include);
                const validatedParams = params_credential_1.CredentialIdSchema.parse(params);
                const validatedData = update_credential_1.UpdateCredentialSchema.parse(body);
                console.log('🔍 CredentialController - validatedParams:', validatedParams);
                console.log('🔍 CredentialController - validatedData:', validatedData);
                console.log('🔍 CredentialController - updateDto:', validatedData);
                const result = yield this.credentialService.update(validatedParams.id, validatedData, include);
                console.log('✅ CredentialController - Credencial atualizada com sucesso:', result);
                return result;
            }
            catch (error) {
                console.error('❌ CredentialController - Erro na atualização:', error);
                this.handleValidationError(error);
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_credential_1.CredentialIdSchema.parse(params);
                yield this.credentialService.remove(validatedParams.id);
                return { message: 'Credential removida com sucesso' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_credential_1.CredentialIdSchema.parse(params);
                const res = yield this.credentialService.hardDelete(validatedParams.id);
                return res;
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
};
exports.CredentialController = CredentialController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('uuid/:uuid'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "findByUuid", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CredentialController.prototype, "hardDelete", null);
exports.CredentialController = CredentialController = __decorate([
    (0, common_1.Controller)('credentials'),
    __metadata("design:paramtypes", [credential_service_1.CredentialService])
], CredentialController);
//# sourceMappingURL=credential.controller.js.map