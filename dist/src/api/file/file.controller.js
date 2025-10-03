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
exports.FileController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const zod_1 = require("zod");
const create_file_1 = require("./dto/create-file");
const params_file_1 = require("./dto/params-file");
const file_service_1 = require("./file.service");
let FileController = class FileController {
    constructor(fileService) {
        this.fileService = fileService;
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
    create(createFileDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 FileController - Iniciando criação de File');
            console.log('📋 FileController - Dados recebidos:', createFileDto);
            console.log('👤 FileController - User ID:', currentUserId);
            return this.fileService.create(createFileDto, currentUserId);
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 FileController - Buscando todos os Files');
            return this.fileService.findAll(query);
        });
    }
    findByStoreId(storeId, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 FileController - Buscando Files por Storage:', storeId);
            return this.fileService.findByStoreId(storeId, currentUserId);
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 FileController - Buscando File por ID:', params.id);
            return this.fileService.findOne(params.id);
        });
    }
    update(params, updateFileDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 FileController - Atualizando File:', params.id);
            return this.fileService.update(params.id, updateFileDto);
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_file_1.FileIdSchema.parse(params);
                const res = yield this.fileService.remove(validatedParams.id);
                return res;
            }
            catch (error) {
                this.handleValidationError(error);
            }
            console.log('🗑️ FileController - Removendo File:', params);
            return this.fileService.remove(params.id);
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('💀 FileController - Hard delete File:', params.id);
            return this.fileService.hardDelete(params.id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📊 FileController - Contando Files');
            const count = yield this.fileService.count(query);
            return { count };
        });
    }
};
exports.FileController = FileController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)('sub')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_file_1.CreateFileDto, String]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('storage/:storeId'),
    __param(0, (0, common_1.Param)('storeId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('sub')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "findByStoreId", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [params_file_1.FileIdDto]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [params_file_1.FileIdDto, Object]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [params_file_1.FileIdDto]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "hardDelete", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FileController.prototype, "count", null);
exports.FileController = FileController = __decorate([
    (0, common_1.Controller)('files'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [file_service_1.FileService])
], FileController);
//# sourceMappingURL=file.controller.js.map