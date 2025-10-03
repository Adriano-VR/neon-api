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
exports.PublicAgentController = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const agent_service_1 = require("./agent.service");
const create_agent_1 = require("./dto/create-agent");
let PublicAgentController = class PublicAgentController {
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
    findPublic(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 PublicAgentController - Buscando agentes públicos');
                console.log('📋 PublicAgentController - Query recebida:', query);
                const result = yield this.agentService.findPublic(query);
                console.log('✅ PublicAgentController - Agentes encontrados:', result.length);
                return result;
            }
            catch (error) {
                console.error('❌ PublicAgentController - Erro ao buscar agentes:', error);
                throw error;
            }
        });
    }
    findBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 PublicAgentController - Buscando agente público por slug:', slug);
                const agent = yield this.agentService.findBySlug(slug);
                console.log('✅ PublicAgentController - Agente encontrado:', agent.id);
                return agent;
            }
            catch (error) {
                console.error('❌ PublicAgentController - Erro ao buscar agente por slug:', error);
                throw error;
            }
        });
    }
    create(body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🚀 PublicAgentController - Recebendo requisição para criar agente público');
                console.log('📋 PublicAgentController - Body recebido:', body);
                const validatedData = create_agent_1.CreateAgentSchema.parse(body);
                console.log('✅ PublicAgentController - Dados validados:', validatedData);
                const defaultUserId = '00000000-0000-0000-0000-000000000000';
                console.log('🚀 PublicAgentController - Chamando service para criar agente');
                const result = yield this.agentService.create(validatedData, defaultUserId);
                console.log('✅ PublicAgentController - Agente criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ PublicAgentController - Erro ao criar agente:', error);
                this.handleValidationError(error);
            }
        });
    }
};
exports.PublicAgentController = PublicAgentController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PublicAgentController.prototype, "findPublic", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicAgentController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PublicAgentController.prototype, "create", null);
exports.PublicAgentController = PublicAgentController = __decorate([
    (0, common_1.Controller)('agents/public'),
    __metadata("design:paramtypes", [agent_service_1.AgentService])
], PublicAgentController);
//# sourceMappingURL=public-agent.controller.js.map