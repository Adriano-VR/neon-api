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
exports.SquadService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const plan_limits_service_1 = require("../../common/services/plan-limits.service");
const plan_limits_types_1 = require("../../common/types/plan-limits.types");
let SquadService = class SquadService {
    constructor(prisma, queryParserService, planLimitsService) {
        this.prisma = prisma;
        this.queryParserService = queryParserService;
        this.planLimitsService = planLimitsService;
    }
    create(createSquadDto, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Criando squad com dados:', createSquadDto);
            const workspaceMember = yield this.prisma.workspaceMember.findFirst({
                where: {
                    profileId: userId,
                    workspaceId: createSquadDto.workspaceId,
                    status: 'ACTIVE',
                },
            });
            if (!workspaceMember) {
                console.log('❌ [SquadService] Usuário não tem acesso ao workspace');
                throw new common_1.ForbiddenException('Você não tem acesso a este workspace');
            }
            console.log('🔒 [SquadService] Verificando limites do plano para criação de squad');
            const planCheck = yield this.planLimitsService.checkPlanLimits(createSquadDto.workspaceId, plan_limits_types_1.PlanAction.SQUAD_CREATION);
            if (!planCheck.allowed) {
                console.log('❌ [SquadService] Limite de squads atingido para este plano');
                console.log(`📊 [SquadService] Uso atual: ${planCheck.currentUsage}/${planCheck.limit}`);
                console.log(`📈 [SquadService] Plano atual: ${planCheck.currentPlan}`);
                console.log(`🚀 [SquadService] Plano sugerido: ${planCheck.suggestedPlan}`);
                throw new common_1.BadRequestException({
                    message: planCheck.message,
                    errorCode: planCheck.errorCode,
                    currentUsage: planCheck.currentUsage,
                    limit: planCheck.limit,
                    currentPlan: planCheck.currentPlan,
                    suggestedPlan: planCheck.suggestedPlan,
                    usagePercentage: planCheck.usagePercentage,
                });
            }
            console.log('✅ [SquadService] Limite de squads permitido:', planCheck.currentUsage + 1, '/', planCheck.limit);
            const squad = yield this.prisma.squad.create({
                data: Object.assign(Object.assign({}, createSquadDto), { status: createSquadDto.status || 'ACTIVE', createdById: userId }),
                include: {
                    workspace: true,
                    createdBy: true,
                    model: true,
                    reasoningModel: true,
                    agents: {
                        include: {
                            model: {
                                include: {
                                    provider: true,
                                },
                            },
                            tags: true,
                        },
                    },
                },
            });
            console.log('✅ [SquadService] Squad criado com sucesso:', squad.id);
            return squad;
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Buscando squads com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                console.log('🔍 [SquadService] Query parseada:', parsedQuery);
                const squads = yield this.prisma.squad.findMany(parsedQuery);
                console.log('✅ [SquadService] Squads encontrados:', squads.length);
                return squads;
            }
            catch (error) {
                console.error('❌ [SquadService] Erro ao buscar squads:', error);
                throw error;
            }
        });
    }
    findPublic(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 SquadService - Buscando squads públicos para marketplace');
            console.log('📋 SquadService - Query recebida:', query);
            const where = {
                marketplaceStatus: 'PUBLISHED',
                is_template: true,
            };
            if (query.category) {
                where.category = query.category;
            }
            if (query.search) {
                where.OR = [
                    { name: { contains: query.search, mode: 'insensitive' } },
                    { description: { contains: query.search, mode: 'insensitive' } },
                ];
            }
            const squads = yield this.prisma.squad.findMany({
                where,
                include: {
                    pricing: true,
                    workspace: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    model: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    reasoningModel: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    agents: {
                        select: {
                            id: true,
                            name: true,
                            description: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
            console.log('✅ SquadService - Squads públicos encontrados:', squads.length);
            return squads;
        });
    }
    findAllByWorkspace(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Buscando squads do workspace:', workspaceId);
            try {
                console.log('🔍 [SquadService] Verificando total de squads no banco...');
                const totalSquads = yield this.prisma.squad.count();
                console.log('📊 [SquadService] Total de squads no banco:', totalSquads);
                console.log('🔍 [SquadService] Verificando se o workspace existe...');
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: workspaceId },
                });
                console.log('🏢 [SquadService] Workspace encontrado:', (workspace === null || workspace === void 0 ? void 0 : workspace.name) || 'não encontrado');
                console.log('🔍 [SquadService] Buscando todos os squads...');
                const allSquads = yield this.prisma.squad.findMany({
                    select: {
                        id: true,
                        name: true,
                        workspaceId: true,
                    },
                });
                console.log('📋 [SquadService] Todos os squads:', allSquads);
                console.log('🔍 [SquadService] Buscando squads do workspace específico...');
                const squads = yield this.prisma.squad.findMany({
                    where: {
                        workspaceId: workspaceId,
                    },
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        workspaceId: true,
                        mode: true,
                        status: true,
                        isActive: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                });
                console.log('✅ [SquadService] Squads encontrados:', squads.length);
                return squads;
            }
            catch (error) {
                console.error('❌ [SquadService] Erro ao buscar squads:', error);
                console.error('❌ [SquadService] Stack trace:', error.stack);
                console.log('⚠️ [SquadService] Retornando array vazio devido ao erro');
                return [];
            }
        });
    }
    findOne(id, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Buscando squad:', id);
            const squad = yield this.prisma.squad.findFirst({
                where: {
                    id,
                    deletedAt: null,
                    workspace: {
                        members: {
                            some: {
                                profileId: userId,
                                status: 'ACTIVE',
                            },
                        },
                    },
                },
                include: {
                    workspace: true,
                    createdBy: true,
                    model: true,
                    reasoningModel: true,
                    agents: {
                        include: {
                            model: {
                                include: {
                                    provider: true,
                                },
                            },
                            tags: true,
                            tools: true,
                        },
                    },
                },
            });
            if (!squad) {
                console.log('❌ [SquadService] Squad não encontrado');
                throw new common_1.NotFoundException('Squad não encontrado');
            }
            console.log('✅ [SquadService] Squad encontrado:', squad.name);
            return squad;
        });
    }
    update(id, updateSquadDto, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Atualizando squad:', id);
            const existingSquad = yield this.findOne(id, userId);
            const squad = yield this.prisma.squad.update({
                where: { id },
                data: Object.assign(Object.assign({}, updateSquadDto), { status: updateSquadDto.status }),
                include: {
                    workspace: true,
                    createdBy: true,
                    model: true,
                    reasoningModel: true,
                    agents: {
                        include: {
                            model: {
                                include: {
                                    provider: true,
                                },
                            },
                            tags: true,
                        },
                    },
                },
            });
            console.log('✅ [SquadService] Squad atualizado com sucesso:', squad.name);
            return squad;
        });
    }
    remove(id, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Deletando squad:', id);
            yield this.findOne(id, userId);
            yield this.prisma.squad.update({
                where: { id },
                data: {
                    deletedAt: new Date(),
                    isActive: false,
                },
            });
            console.log('✅ [SquadService] Squad deletado com sucesso');
        });
    }
    addAgents(id, agentIds, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Adicionando agentes ao squad:', id, agentIds);
            const squad = yield this.findOne(id, userId);
            const agents = yield this.prisma.agent.findMany({
                where: {
                    id: { in: agentIds },
                    workspaceId: squad.workspaceId,
                    deletedAt: null,
                },
            });
            if (agents.length !== agentIds.length) {
                console.log('❌ [SquadService] Alguns agentes não foram encontrados');
                throw new common_1.NotFoundException('Alguns agentes não foram encontrados');
            }
            yield this.prisma.agent.updateMany({
                where: {
                    id: { in: agentIds },
                },
                data: {
                    squadId: id,
                },
            });
            const updatedSquad = yield this.findOne(id, userId);
            console.log('✅ [SquadService] Agentes adicionados com sucesso');
            return updatedSquad;
        });
    }
    removeAgent(id, agentId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Removendo agente do squad:', id, agentId);
            yield this.findOne(id, userId);
            const agent = yield this.prisma.agent.findFirst({
                where: {
                    id: agentId,
                    squadId: id,
                    deletedAt: null,
                },
            });
            if (!agent) {
                console.log('❌ [SquadService] Agente não encontrado no squad');
                throw new common_1.NotFoundException('Agente não encontrado no squad');
            }
            yield this.prisma.agent.update({
                where: { id: agentId },
                data: {
                    squadId: null,
                },
            });
            const updatedSquad = yield this.findOne(id, userId);
            console.log('✅ [SquadService] Agente removido com sucesso');
            return updatedSquad;
        });
    }
    getAvailableAgents(workspaceId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Buscando agentes disponíveis para o workspace:', workspaceId);
            const workspaceMember = yield this.prisma.workspaceMember.findFirst({
                where: {
                    profileId: userId,
                    workspaceId,
                    status: 'ACTIVE',
                },
            });
            if (!workspaceMember) {
                console.log('❌ [SquadService] Usuário não tem acesso ao workspace');
                throw new common_1.ForbiddenException('Você não tem acesso a este workspace');
            }
            const agents = yield this.prisma.agent.findMany({
                where: {
                    workspaceId,
                    deletedAt: null,
                    squadId: null,
                },
                include: {
                    model: {
                        include: {
                            provider: true,
                        },
                    },
                    tags: true,
                },
                orderBy: {
                    name: 'asc',
                },
            });
            console.log('✅ [SquadService] Agentes disponíveis encontrados:', agents.length);
            return agents;
        });
    }
    getAvailableModels() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [SquadService] Buscando modelos disponíveis');
            const models = yield this.prisma.model.findMany({
                where: {
                    isActive: true,
                    status: 'published',
                },
                include: {
                    provider: true,
                },
                orderBy: {
                    name: 'asc',
                },
            });
            console.log('✅ [SquadService] Modelos encontrados:', models.length);
            return models;
        });
    }
};
exports.SquadService = SquadService;
exports.SquadService = SquadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        query_parser_service_1.QueryParserService,
        plan_limits_service_1.PlanLimitsService])
], SquadService);
//# sourceMappingURL=squad.service.js.map