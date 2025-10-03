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
exports.VectorFileController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const create_vector_file_1 = require("./dto/create-vector-file");
const params_vector_file_1 = require("./dto/params-vector-file");
const update_vector_file_1 = require("./dto/update-vector-file");
const vector_file_service_1 = require("./vector-file.service");
let VectorFileController = class VectorFileController {
    constructor(vectorFileService) {
        this.vectorFileService = vectorFileService;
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
    create(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 VectorFileController - Recebendo requisição para criar VectorFile');
                console.log('📋 VectorFileController - Body recebido:', body);
                console.log('👤 VectorFileController - Request user:', req === null || req === void 0 ? void 0 : req.user);
                const validatedData = create_vector_file_1.CreateVectorFileSchema.parse(body);
                console.log('✅ VectorFileController - Dados validados:', validatedData);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 VectorFileController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ VectorFileController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                console.log('🚀 VectorFileController - Chamando service para criar VectorFile');
                const result = yield this.vectorFileService.create(validatedData, userId);
                console.log('✅ VectorFileController - VectorFile criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ VectorFileController - Erro ao criar VectorFile:', error);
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
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.vectorFileService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.vectorFileService.count(query) };
        });
    }
    findByStoreId(storeId, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                if (!userId) {
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                return this.vectorFileService.findByStoreId(storeId, userId);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_vector_file_1.VectorFileIdSchema.parse(params);
                return this.vectorFileService.findOne(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 VectorFileController - Recebendo requisição para atualizar VectorFile', params.id, body);
            console.log('🔍 Tipo do body:', typeof body);
            console.log('🔍 Keys do body:', Object.keys(body));
            try {
                const validatedParams = params_vector_file_1.VectorFileIdSchema.parse(params);
                console.log('🔍 Antes da validação UpdateVectorFileSchema');
                const validationResult = update_vector_file_1.UpdateVectorFileSchema.safeParse(body);
                if (!validationResult.success) {
                    console.log('❌ Erro na validação:', validationResult.error.errors);
                    throw validationResult.error;
                }
                const validatedData = validationResult.data;
                console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
                console.log('🔍 Keys do validatedData:', Object.keys(validatedData));
                return this.vectorFileService.update(validatedParams.id, validatedData);
            }
            catch (error) {
                console.log('🚨 Erro capturado:', error);
                this.handleValidationError(error);
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_vector_file_1.VectorFileIdSchema.parse(params);
                yield this.vectorFileService.remove(validatedParams.id);
                return { message: 'VectorFile removido com sucesso' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_vector_file_1.VectorFileIdSchema.parse(params);
                yield this.vectorFileService.hardDelete(validatedParams.id);
                return { message: 'VectorFile removido permanentemente' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
};
exports.VectorFileController = VectorFileController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "count", null);
__decorate([
    (0, common_1.Get)('by-store/:storeId'),
    __param(0, (0, common_1.Param)('storeId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "findByStoreId", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VectorFileController.prototype, "hardDelete", null);
exports.VectorFileController = VectorFileController = __decorate([
    (0, common_1.Controller)('vector-files'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [vector_file_service_1.VectorFileService])
], VectorFileController);
//# sourceMappingURL=vector-file.controller.js.map