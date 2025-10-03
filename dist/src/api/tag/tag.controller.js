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
exports.TagController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const tag_service_1 = require("./tag.service");
let TagController = class TagController {
    constructor(tagService) {
        this.tagService = tagService;
    }
    handleZodError(error) {
        console.error('❌ Erro de validação Zod:', error.errors);
        throw new common_1.BadRequestException({
            message: 'Dados inválidos',
            errors: error.errors,
        });
    }
    create(body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🚀 TagController - Criando nova tag:', body);
                const result = yield this.tagService.create(body);
                console.log('✅ TagController - Tag criada com sucesso:', result);
                return result;
            }
            catch (error) {
                if (error instanceof zod_1.ZodError) {
                    this.handleZodError(error);
                }
                console.error('❌ TagController - Erro ao criar tag:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 TagController - Buscando tags com query:', query);
                const result = yield this.tagService.findAll(query);
                console.log('✅ TagController - Tags encontradas:', result.length);
                return result;
            }
            catch (error) {
                console.error('❌ TagController - Erro ao buscar tags:', error);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔢 TagController - Contando tags com query:', query);
                const count = yield this.tagService.count(query);
                console.log('✅ TagController - Total de tags:', count);
                return { count };
            }
            catch (error) {
                console.error('❌ TagController - Erro ao contar tags:', error);
                throw error;
            }
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 TagController - Buscando tag por ID:', id);
                const result = yield this.tagService.findOne(id);
                console.log('✅ TagController - Tag encontrada:', result);
                return result;
            }
            catch (error) {
                console.error('❌ TagController - Erro ao buscar tag:', error);
                throw error;
            }
        });
    }
    update(id, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 TagController - Atualizando tag:', id, body);
                const result = yield this.tagService.update(id, body);
                console.log('✅ TagController - Tag atualizada com sucesso:', result);
                return result;
            }
            catch (error) {
                if (error instanceof zod_1.ZodError) {
                    this.handleZodError(error);
                }
                console.error('❌ TagController - Erro ao atualizar tag:', error);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🗑️ TagController - Removendo tag:', id);
                yield this.tagService.remove(id);
                console.log('✅ TagController - Tag removida com sucesso');
            }
            catch (error) {
                console.error('❌ TagController - Erro ao remover tag:', error);
                throw error;
            }
        });
    }
};
exports.TagController = TagController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TagController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TagController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TagController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TagController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TagController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TagController.prototype, "remove", null);
exports.TagController = TagController = __decorate([
    (0, common_1.Controller)('tags'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [tag_service_1.TagService])
], TagController);
//# sourceMappingURL=tag.controller.js.map