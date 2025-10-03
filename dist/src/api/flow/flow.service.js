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
exports.FlowService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let FlowService = class FlowService {
    constructor(flowRepository, queryParserService, prisma) {
        this.flowRepository = flowRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createFlowDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 FlowService - Iniciando criação de flow');
            console.log('📋 FlowService - Dados recebidos:', createFlowDto);
            console.log('👤 FlowService - User ID:', currentUserId);
            let targetWorkspaceId = createFlowDto.workspaceId;
            console.log('🏢 FlowService - WorkspaceId recebido:', targetWorkspaceId);
            if (!targetWorkspaceId) {
                console.log('🔍 FlowService - Buscando workspace selecionado do usuário');
                const user = yield this.prisma.profile.findUnique({
                    where: { id: currentUserId },
                    select: { workspaceSelectedId: true },
                });
                console.log('👤 FlowService - Dados do usuário:', user);
                if (!(user === null || user === void 0 ? void 0 : user.workspaceSelectedId)) {
                    console.log('❌ FlowService - Usuário não tem workspace selecionado');
                    throw new common_1.NotFoundException('Workspace não encontrado para o usuário atual');
                }
                targetWorkspaceId = user.workspaceSelectedId;
                console.log('✅ FlowService - Usando workspace selecionado:', targetWorkspaceId);
            }
            else {
                console.log('🔍 FlowService - Validando se workspace existe:', targetWorkspaceId);
                const workspaceExists = yield this.prisma.workspace.findUnique({
                    where: { id: targetWorkspaceId },
                    select: { id: true },
                });
                console.log('🏢 FlowService - Workspace encontrado:', workspaceExists);
                if (!workspaceExists) {
                    console.log('❌ FlowService - Workspace não existe:', targetWorkspaceId);
                    throw new common_1.NotFoundException('Workspace informado não existe');
                }
            }
            console.log('🔍 FlowService - Validando se usuário é membro do workspace');
            const membership = yield this.prisma.workspaceMember.findFirst({
                where: {
                    profileId: currentUserId,
                    workspaceId: targetWorkspaceId,
                },
                select: { id: true },
            });
            console.log('👥 FlowService - Membership encontrado:', membership);
            if (!membership) {
                console.log('❌ FlowService - Usuário não é membro do workspace');
                throw new common_1.NotFoundException('Usuário não pertence ao workspace informado');
            }
            console.log('✅ FlowService - Criando flow no repositório');
            const flowData = Object.assign(Object.assign({}, createFlowDto), { workspaceId: targetWorkspaceId });
            console.log('📦 FlowService - Dados para criação:', flowData);
            try {
                const result = yield this.flowRepository.create(flowData);
                console.log('✅ FlowService - Flow criado com sucesso:', result.id);
                if (createFlowDto.definition) {
                    console.log('🔄 FlowService - Sincronizando definition do novo flow...');
                    yield this.syncDefinitionWithNodesAndEdges(result.id, createFlowDto.definition);
                }
                return result;
            }
            catch (error) {
                console.error('❌ FlowService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.flowRepository.findWithQuery(parsedQuery);
        });
    }
    findAllWithStats(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const flows = yield this.prisma.flow.findMany({
                where: {},
                include: {
                    workspace: true,
                    _count: {
                        select: {
                            nodes: true,
                            edges: true,
                            threads: true,
                        },
                    },
                },
                orderBy: { updatedAt: 'desc' },
            });
            return flows;
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const flow = yield this.flowRepository.findById(id);
            if (!flow) {
                throw new common_1.NotFoundException(`Flow com ID ${id} não encontrado`);
            }
            return flow;
        });
    }
    findOneWithNodesAndEdges(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const flow = yield this.prisma.flow.findUnique({
                where: { id },
                include: {
                    nodes: {
                        include: {
                            edgesFrom: true,
                            edgesTo: true,
                        },
                    },
                    edges: {
                        include: {
                            source: true,
                            target: true,
                        },
                    },
                    workspace: true,
                    threads: {
                        where: { type: 'GENERIC' },
                        orderBy: { createdAt: 'desc' },
                        take: 10,
                    },
                },
            });
            if (!flow) {
                throw new common_1.NotFoundException(`Flow com ID ${id} não encontrado`);
            }
            return flow;
        });
    }
    update(id, updateFlowDto) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            console.log('🚀 FlowService - Atualizando flow:', id, updateFlowDto);
            if (updateFlowDto.definition) {
                console.log('🔄 FlowService - Sincronizando definition com nodes/edges...');
                yield this.syncDefinitionWithNodesAndEdges(id, updateFlowDto.definition);
            }
            return this.flowRepository.update(id, updateFlowDto);
        });
    }
    syncDefinitionWithNodesAndEdges(flowId, definition) {
        return __awaiter(this, void 0, void 0, function* () {
            const { nodes = [], edges = [] } = definition;
            console.log(`🔄 Sincronizando ${nodes.length} nodes e ${edges.length} edges para flow ${flowId}`);
            try {
                yield this.prisma.$transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                    console.log('🗑️ Deletando edges existentes...');
                    yield tx.edge.deleteMany({
                        where: { flowId },
                    });
                    console.log('🗑️ Deletando nodes existentes...');
                    yield tx.node.deleteMany({
                        where: { flowId },
                    });
                    console.log('➕ Criando novos nodes...');
                    for (const nodeData of nodes) {
                        yield tx.node.create({
                            data: {
                                id: nodeData.id,
                                type: nodeData.type,
                                data: Object.assign(Object.assign({}, nodeData), { id: undefined, type: undefined }),
                                flowId,
                            },
                        });
                    }
                    console.log('➕ Criando novos edges...');
                    for (const edgeData of edges) {
                        yield tx.edge.create({
                            data: {
                                id: edgeData.id,
                                sourceId: edgeData.source,
                                targetId: edgeData.target,
                                flowId,
                                type: edgeData.type || 'smoothstep',
                                animated: edgeData.animated || true,
                                style: edgeData.style || { stroke: '#64748b', strokeWidth: 2 },
                                markerEnd: edgeData.markerEnd || {
                                    type: 'arrowclosed',
                                    color: '#64748b',
                                    width: 20,
                                    height: 20,
                                },
                                label: edgeData.label,
                                labelStyle: edgeData.labelStyle,
                                labelBgStyle: edgeData.labelBgStyle,
                                labelBgPadding: edgeData.labelBgPadding,
                                labelBgBorderRadius: edgeData.labelBgBorderRadius || 4,
                            },
                        });
                    }
                }));
                console.log(`✅ Sincronização concluída: ${nodes.length} nodes e ${edges.length} edges`);
            }
            catch (error) {
                console.error('❌ Erro na sincronização:', error);
                throw new Error(`Falha ao sincronizar definition: ${error.message}`);
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.flowRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.flowRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log(query, 'ORIGINAL QUERY - COUNT - FLOW');
            console.log(parsedQuery, 'PARSED QUERY - COUNT - FLOW');
            return this.flowRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.flowRepository.exists(where);
        });
    }
    getFlowStats(id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const flow = yield this.prisma.flow.findUnique({
                where: { id },
                include: {
                    _count: {
                        select: {
                            nodes: true,
                            edges: true,
                            threads: true,
                        },
                    },
                    threads: {
                        where: { type: 'GENERIC' },
                        select: {
                            status: true,
                            duration: true,
                            createdAt: true,
                        },
                        orderBy: { createdAt: 'desc' },
                        take: 100,
                    },
                },
            });
            if (!flow) {
                throw new common_1.NotFoundException(`Flow com ID ${id} não encontrado`);
            }
            const totalExecutions = flow._count.threads;
            const completedExecutions = flow.threads.filter((t) => t.status === 'COMPLETED').length;
            const failedExecutions = flow.threads.filter((t) => t.status === 'FAILED').length;
            const avgDuration = flow.threads.length > 0
                ? flow.threads.reduce((sum, t) => sum + (t.duration || 0), 0) /
                    flow.threads.length
                : 0;
            return {
                flowId: flow.id,
                flowName: flow.name,
                nodes: flow._count.nodes,
                edges: flow._count.edges,
                totalExecutions,
                completedExecutions,
                failedExecutions,
                successRate: totalExecutions > 0 ? (completedExecutions / totalExecutions) * 100 : 0,
                averageDuration: avgDuration,
                lastExecution: ((_a = flow.threads[0]) === null || _a === void 0 ? void 0 : _a.createdAt) || null,
            };
        });
    }
    toggleStatus(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 FlowService - Alternando status do flow:', id);
            const currentFlow = yield this.flowRepository.findById(id);
            if (!currentFlow) {
                console.log('❌ FlowService - Flow não encontrado:', id);
                throw new common_1.NotFoundException('Flow não encontrado');
            }
            const newStatus = currentFlow.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
            console.log('🔄 FlowService - Status atual:', currentFlow.status, '-> Novo status:', newStatus);
            const updatedFlow = yield this.flowRepository.update(id, {
                status: newStatus,
            });
            console.log('✅ FlowService - Status alternado com sucesso:', updatedFlow.status);
            return updatedFlow;
        });
    }
};
exports.FlowService = FlowService;
exports.FlowService = FlowService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], FlowService);
//# sourceMappingURL=flow.service.js.map