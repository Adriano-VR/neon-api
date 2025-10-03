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
exports.SquadController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const squad_service_1 = require("./squad.service");
const create_squad_dto_1 = require("./dto/create-squad.dto");
const update_squad_dto_1 = require("./dto/update-squad.dto");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let SquadController = class SquadController {
    constructor(squadService) {
        this.squadService = squadService;
    }
    create(createSquadDto, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Criando novo squad');
            console.log('📋 [SquadController] Dados recebidos:', JSON.stringify(createSquadDto, null, 2));
            console.log('👤 [SquadController] Usuário:', user.id);
            try {
                const squad = yield this.squadService.create(createSquadDto, user.id);
                console.log('✅ [SquadController] Squad criado com sucesso:', squad.id);
                return squad;
            }
            catch (error) {
                console.error('❌ [SquadController] Erro ao criar squad:', error);
                if (error.response &&
                    error.response.errorCode === 'PLAN_LIMIT_EXCEEDED') {
                    console.log('📊 [SquadController] Detalhes do limite:');
                    console.log(`   - Uso atual: ${error.response.currentUsage}`);
                    console.log(`   - Limite: ${error.response.limit}`);
                    console.log(`   - Plano atual: ${error.response.currentPlan}`);
                    console.log(`   - Plano sugerido: ${error.response.suggestedPlan}`);
                    console.log(`   - Percentual de uso: ${error.response.usagePercentage}%`);
                }
                throw error;
            }
        });
    }
    findAll(query, user) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🎯 [SquadController] Listando squads com query:', query);
            try {
                console.log('🔍 [SquadController] Chamando squadService.findAll...');
                const squads = yield this.squadService.findAll(query);
                console.log('✅ [SquadController] Squads encontrados:', Array.isArray(squads) ? squads.length : (_a = squads.data) === null || _a === void 0 ? void 0 : _a.length);
                return squads;
            }
            catch (error) {
                console.error('❌ [SquadController] Erro ao buscar squads:', error);
                console.error('❌ [SquadController] Stack trace:', error.stack);
                throw error;
            }
        });
    }
    getAvailableAgents(workspaceId, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Buscando agentes disponíveis para workspace:', workspaceId);
            const agents = yield this.squadService.getAvailableAgents(workspaceId, user.id);
            console.log('✅ [SquadController] Agentes disponíveis encontrados:', agents.length);
            return agents;
        });
    }
    getAvailableModels() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Buscando modelos disponíveis');
            const models = yield this.squadService.getAvailableModels();
            console.log('✅ [SquadController] Modelos encontrados:', models.length);
            return models;
        });
    }
    findAllByWorkspace(workspaceId, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Listando squads do workspace:', workspaceId);
            try {
                if (!workspaceId) {
                    console.log('⚠️ [SquadController] WorkspaceId não fornecido');
                    return [];
                }
                console.log('🔍 [SquadController] Chamando squadService.findAllByWorkspace...');
                const squads = yield this.squadService.findAllByWorkspace(workspaceId);
                console.log('✅ [SquadController] Squads encontrados:', squads.length);
                return squads;
            }
            catch (error) {
                console.error('❌ [SquadController] Erro ao buscar squads:', error);
                console.error('❌ [SquadController] Stack trace:', error.stack);
                throw error;
            }
        });
    }
    findOne(id, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Buscando squad:', id);
            const squad = yield this.squadService.findOne(id, user.id);
            console.log('✅ [SquadController] Squad encontrado:', squad.name);
            return squad;
        });
    }
    update(id, updateSquadDto, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Atualizando squad:', id);
            const squad = yield this.squadService.update(id, updateSquadDto, user.id);
            console.log('✅ [SquadController] Squad atualizado com sucesso:', squad.name);
            return squad;
        });
    }
    remove(id, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Deletando squad:', id);
            yield this.squadService.remove(id, user.id);
            console.log('✅ [SquadController] Squad deletado com sucesso');
        });
    }
    addAgents(id, body, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Adicionando agentes ao squad:', id);
            const squad = yield this.squadService.addAgents(id, body.agentIds, user.id);
            console.log('✅ [SquadController] Agentes adicionados com sucesso');
            return squad;
        });
    }
    removeAgent(id, agentId, user) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadController] Removendo agente do squad:', id, agentId);
            const squad = yield this.squadService.removeAgent(id, agentId, user.id);
            console.log('✅ [SquadController] Agente removido com sucesso');
            return squad;
        });
    }
};
exports.SquadController = SquadController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Criar um novo squad' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Squad criado com sucesso' }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dados inválidos ou limite de plano atingido',
    }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Acesso negado ao workspace' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_squad_dto_1.CreateSquadDto, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todos os squads com query' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de squads retornada com sucesso',
    }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('available-agents'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Listar agentes disponíveis para adicionar ao squad',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Lista de agentes disponíveis' }),
    __param(0, (0, common_1.Query)('workspaceId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "getAvailableAgents", null);
__decorate([
    (0, common_1.Get)('available-models'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar modelos disponíveis para squad' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Lista de modelos disponíveis' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "getAvailableModels", null);
__decorate([
    (0, common_1.Get)('workspace/:workspaceId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todos os squads do workspace' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de squads retornada com sucesso',
    }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "findAllByWorkspace", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Buscar squad por ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Squad encontrado com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Squad não encontrado' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar squad' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Squad atualizado com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Squad não encontrado' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_squad_dto_1.UpdateSquadDto, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Deletar squad' }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Squad deletado com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Squad não encontrado' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/agents'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Adicionar agentes ao squad' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Agentes adicionados com sucesso' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "addAgents", null);
__decorate([
    (0, common_1.Delete)(':id/agents/:agentId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Remover agente do squad' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Agente removido com sucesso' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('agentId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], SquadController.prototype, "removeAgent", null);
exports.SquadController = SquadController = __decorate([
    (0, swagger_1.ApiTags)('Squads'),
    (0, common_1.Controller)('squads'),
    __metadata("design:paramtypes", [squad_service_1.SquadService])
], SquadController);
//# sourceMappingURL=squad.controller.js.map