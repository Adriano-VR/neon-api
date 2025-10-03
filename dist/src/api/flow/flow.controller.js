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
exports.FlowController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const create_flow_1 = require("./dto/create-flow");
const params_flow_1 = require("./dto/params-flow");
const update_flow_1 = require("./dto/update-flow");
const flow_service_1 = require("./flow.service");
let FlowController = class FlowController {
    constructor(flowService) {
        this.flowService = flowService;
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
                console.log('🚀 FlowController - Recebendo requisição para criar flow');
                console.log('📋 FlowController - Body recebido:', body);
                console.log('👤 FlowController - Request user:', req === null || req === void 0 ? void 0 : req.user);
                const validatedData = create_flow_1.CreateFlowSchema.parse(body);
                console.log('✅ FlowController - Dados validados:', validatedData);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 FlowController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ FlowController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                console.log('🚀 FlowController - Chamando service para criar flow');
                const result = yield this.flowService.create(validatedData, userId);
                console.log('✅ FlowController - Flow criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ FlowController - Erro ao criar flow:', error);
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
            return this.flowService.findAll(query);
        });
    }
    findAllWithStats(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.flowService.findAllWithStats(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.flowService.count(query) };
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_flow_1.FlowIdSchema.parse(params);
                return this.flowService.findOne(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findOneWithNodes(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_flow_1.FlowIdSchema.parse(params);
                return this.flowService.findOneWithNodesAndEdges(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    getFlowStats(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_flow_1.FlowIdSchema.parse(params);
                return this.flowService.getFlowStats(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 FlowController - Recebendo requisição para atualizar flow', params.id, body);
            console.log('🔍 Tipo do body:', typeof body);
            console.log('🔍 Keys do body:', Object.keys(body));
            try {
                const validatedParams = params_flow_1.FlowIdSchema.parse(params);
                console.log('🔍 Antes da validação UpdateFlowSchema');
                const validationResult = update_flow_1.UpdateFlowSchema.safeParse(body);
                if (!validationResult.success) {
                    console.log('❌ Erro na validação:', validationResult.error.errors);
                    throw validationResult.error;
                }
                const validatedData = validationResult.data;
                console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
                console.log('🔍 Keys do validatedData:', Object.keys(validatedData));
                return this.flowService.update(validatedParams.id, validatedData);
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
                const validatedParams = params_flow_1.FlowIdSchema.parse(params);
                yield this.flowService.remove(validatedParams.id);
                return { message: 'Flow removido com sucesso' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_flow_1.FlowIdSchema.parse(params);
                yield this.flowService.hardDelete(validatedParams.id);
                return { message: 'Flow removido permanentemente' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    toggleStatus(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 FlowController - Alternando status do flow');
                const validatedParams = params_flow_1.FlowIdSchema.parse(params);
                const result = yield this.flowService.toggleStatus(validatedParams.id);
                console.log('✅ FlowController - Status alternado com sucesso:', result.status);
                return result;
            }
            catch (error) {
                console.error('❌ FlowController - Erro ao alternar status:', error);
                this.handleValidationError(error);
            }
        });
    }
};
exports.FlowController = FlowController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('with-stats'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "findAllWithStats", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/with-nodes'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "findOneWithNodes", null);
__decorate([
    (0, common_1.Get)(':id/stats'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "getFlowStats", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "hardDelete", null);
__decorate([
    (0, common_1.Patch)(':id/toggle-status'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FlowController.prototype, "toggleStatus", null);
exports.FlowController = FlowController = __decorate([
    (0, common_1.Controller)('flows'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [flow_service_1.FlowService])
], FlowController);
//# sourceMappingURL=flow.controller.js.map