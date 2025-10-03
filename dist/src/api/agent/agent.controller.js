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
exports.AgentController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const agent_service_1 = require("./agent.service");
const create_agent_1 = require("./dto/create-agent");
const params_agent_1 = require("./dto/params-agent");
const update_agent_1 = require("./dto/update-agent");
let AgentController = class AgentController {
    constructor(agentService) {
        this.agentService = agentService;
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
                console.log('🚀 AgentController - Recebendo requisição para criar agente');
                console.log('📋 AgentController - Body recebido:', body);
                console.log('👤 AgentController - Request user:', req === null || req === void 0 ? void 0 : req.user);
                const validatedData = create_agent_1.CreateAgentSchema.parse(body);
                console.log('✅ AgentController - Dados validados:', validatedData);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 AgentController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ AgentController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                console.log('🚀 AgentController - Chamando service para criar agente');
                const result = yield this.agentService.create(validatedData, userId);
                console.log('✅ AgentController - Agente criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ AgentController - Erro ao criar agente:', error);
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
            return this.agentService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.agentService.count(query) };
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                return this.agentService.findOne(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findBySlug(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_agent_1.AgentSlugSchema.parse(params);
                return this.agentService.findBySlug(validatedParams.slug);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 AgentController - Recebendo requisição para atualizar agente', params.id, body);
            console.log('🔍 Tipo do body:', typeof body);
            console.log('🔍 Keys do body:', Object.keys(body));
            try {
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                console.log('🔍 Antes da validação UpdateAgentSchema');
                const validationResult = update_agent_1.UpdateAgentSchema.safeParse(body);
                if (!validationResult.success) {
                    console.log('❌ Erro na validação:', validationResult.error.errors);
                    throw validationResult.error;
                }
                const validatedData = validationResult.data;
                console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
                console.log('🔍 Keys do validatedData:', Object.keys(validatedData));
                return this.agentService.update(validatedParams.id, validatedData);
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
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                yield this.agentService.remove(validatedParams.id);
                return { message: 'Agente removido com sucesso' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                yield this.agentService.hardDelete(validatedParams.id);
                return { message: 'Agente removido permanentemente' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    toggleStatus(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 AgentController - Alternando status do agente');
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                const result = yield this.agentService.toggleStatus(validatedParams.id);
                console.log('✅ AgentController - Status alternado com sucesso:', result.is_published);
                return result;
            }
            catch (error) {
                console.error('❌ AgentController - Erro ao alternar status:', error);
                this.handleValidationError(error);
            }
        });
    }
    addSubagent(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('👥 AgentController - Adicionando subagente:', {
                    agentId: params.id,
                    subagentId: body.subagentId,
                });
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                const result = yield this.agentService.addSubagent(validatedParams.id, body.subagentId);
                console.log('✅ AgentController - Subagente adicionado com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ AgentController - Erro ao adicionar subagente:', error);
                this.handleValidationError(error);
            }
        });
    }
    removeSubagent(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('👥 AgentController - Removendo subagente:', {
                    agentId: params.id,
                    subagentId: params.subagentId,
                });
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                const result = yield this.agentService.removeSubagent(validatedParams.id, params.subagentId);
                console.log('✅ AgentController - Subagente removido com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ AgentController - Erro ao remover subagente:', error);
                this.handleValidationError(error);
            }
        });
    }
    getSubagents(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('👥 AgentController - Buscando subagentes do agente:', params.id);
                const validatedParams = params_agent_1.AgentIdSchema.parse(params);
                const result = yield this.agentService.getSubagents(validatedParams.id);
                console.log('✅ AgentController - Subagentes encontrados:', result.length);
                return result;
            }
            catch (error) {
                console.error('❌ AgentController - Erro ao buscar subagentes:', error);
                this.handleValidationError(error);
            }
        });
    }
};
exports.AgentController = AgentController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "hardDelete", null);
__decorate([
    (0, common_1.Patch)(':id/toggle-status'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "toggleStatus", null);
__decorate([
    (0, common_1.Post)(':id/subagents'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "addSubagent", null);
__decorate([
    (0, common_1.Delete)(':id/subagents/:subagentId'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "removeSubagent", null);
__decorate([
    (0, common_1.Get)(':id/subagents'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentController.prototype, "getSubagents", null);
exports.AgentController = AgentController = __decorate([
    (0, common_1.Controller)('agents'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [agent_service_1.AgentService])
], AgentController);
//# sourceMappingURL=agent.controller.js.map