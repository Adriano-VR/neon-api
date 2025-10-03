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
exports.ToolController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const create_tool_1 = require("./dto/create-tool");
const params_tool_1 = require("./dto/params-tool");
const update_tool_1 = require("./dto/update-tool");
const tool_service_1 = require("./tool.service");
let ToolController = class ToolController {
    constructor(toolService) {
        this.toolService = toolService;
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
                console.log('🚀 ToolController - Recebendo requisição para criar tool');
                console.log('📋 ToolController - Body recebido:', body);
                console.log('👤 ToolController - Request user:', req === null || req === void 0 ? void 0 : req.user);
                const validatedData = create_tool_1.CreateToolSchema.parse(body);
                console.log('✅ ToolController - Dados validados:', validatedData);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 ToolController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ ToolController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                console.log('🚀 ToolController - Chamando service para criar tool');
                const result = yield this.toolService.create(validatedData, userId);
                console.log('✅ ToolController - Tool criada com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ ToolController - Erro ao criar tool:', error);
                this.handleValidationError(error);
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.toolService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.toolService.count(query) };
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_tool_1.ToolIdSchema.parse(params);
                return this.toolService.findOne(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findBySlug(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_tool_1.ToolSlugSchema.parse(params);
                return this.toolService.findBySlug(validatedParams.slug);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ToolController - Recebendo requisição para atualizar tool', params.id, body);
            try {
                const validatedParams = params_tool_1.ToolIdSchema.parse(params);
                const validatedData = update_tool_1.UpdateToolSchema.parse(body);
                console.log('✅ ToolController - Validação bem-sucedida');
                return this.toolService.update(validatedParams.id, validatedData);
            }
            catch (error) {
                console.log('🚨 ToolController - Erro capturado:', error);
                this.handleValidationError(error);
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_tool_1.ToolIdSchema.parse(params);
                yield this.toolService.remove(validatedParams.id);
                return { message: 'Tool removida com sucesso' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_tool_1.ToolIdSchema.parse(params);
                yield this.toolService.hardDelete(validatedParams.id);
                return { message: 'Tool removida permanentemente' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    toggleStatus(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 ToolController - Alternando status da tool');
                const validatedParams = params_tool_1.ToolIdSchema.parse(params);
                const result = yield this.toolService.toggleStatus(validatedParams.id);
                console.log('✅ ToolController - Status alternado com sucesso:', result.isActive);
                return result;
            }
            catch (error) {
                console.error('❌ ToolController - Erro ao alternar status:', error);
                this.handleValidationError(error);
            }
        });
    }
    findByAgent(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.toolService.findByAgent(agentId);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
};
exports.ToolController = ToolController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "hardDelete", null);
__decorate([
    (0, common_1.Patch)(':id/toggle-status'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "toggleStatus", null);
__decorate([
    (0, common_1.Get)('agent/:agentId'),
    __param(0, (0, common_1.Param)('agentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ToolController.prototype, "findByAgent", null);
exports.ToolController = ToolController = __decorate([
    (0, common_1.Controller)('tools'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [tool_service_1.ToolService])
], ToolController);
//# sourceMappingURL=tool.controller.js.map