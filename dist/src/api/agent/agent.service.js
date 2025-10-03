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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const plan_limits_service_1 = require("../../common/services/plan-limits.service");
const plan_limits_types_1 = require("../../common/types/plan-limits.types");
const fs = require("fs");
const path = require("path");
let AgentService = class AgentService {
    constructor(agentRepository, queryParserService, prisma, planLimitsService) {
        this.agentRepository = agentRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
        this.planLimitsService = planLimitsService;
    }
    generateAgentInstructions(agentName, agentDescription, agentCategory) {
        console.log('📝 AgentService - Gerando instruções personalizadas para:', agentName);
        try {
            const templatePath = path.join(process.cwd(), 'src', 'api', 'agent', 'instructions_template.md');
            console.log('📁 AgentService - Caminho do template:', templatePath);
            const template = fs.readFileSync(templatePath, 'utf-8');
            console.log('✅ AgentService - Template lido com sucesso');
            const shortSlug = this.agentRepository
                .makeSlug(agentName)
                .replace(/-/g, '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');
            const personalizedInstructions = template
                .replace(/\[nome_curto\]/g, shortSlug)
                .replace(/\[Nome do Agente\]/g, agentName)
                .replace(/\[papel\/especialização\]/g, agentCategory || 'Assistente de IA')
                .replace(/\[responsabilidade principal\]/g, agentDescription || 'Fornecer assistência e suporte')
                .replace(/\[público-alvo\]/g, 'Usuários da plataforma')
                .replace(/\[responsabilidade\]/g, agentDescription || 'Fornecer assistência e suporte')
                .replace(/\[restrições específicas\]/g, 'Seguir as políticas de segurança e privacidade da plataforma')
                .replace(/\[Detalhe de fundo 1\]/g, 'Agente criado na plataforma SuperSquad')
                .replace(/\[Detalhe de fundo 2\]/g, `Categoria: ${agentCategory || 'Geral'}`)
                .replace(/\[Fonte\/Política\]/g, 'Políticas internas da SuperSquad')
                .replace(/\[Critério 1\]/g, 'Tarefa executada com sucesso')
                .replace(/\[Critério 2\]/g, 'Resposta dentro do escopo definido')
                .replace(/\[Critério 3\]/g, 'Conformidade com políticas de segurança');
            console.log('✅ AgentService - Instruções personalizadas geradas com sucesso');
            return personalizedInstructions;
        }
        catch (error) {
            console.error('❌ AgentService - Erro ao gerar instruções:', error);
            const fallbackInstructions = `# Instruções do Agente ${agentName}

## Identificação
- **ID:** agent-${this.agentRepository.makeSlug(agentName).replace(/-/g, '')}
- **Nome:** Agente de IA - ${agentName}
- **Versão:** 1.0
- **Idioma:** pt-BR
- **Timezone:** America/Sao_Paulo

## Função
Você é um assistente de IA especializado em ${agentCategory || 'assistência geral'}.

## Objetivo Principal
${agentDescription || 'Fornecer assistência e suporte aos usuários da plataforma.'}

## Instruções de Base
- Responder somente quando tiver ≥ 90% de certeza
- Executar apenas as tarefas descritas
- Validar escopo antes de responder
- Negar solicitações fora de escopo com clareza
- Não gerar exploits, payloads ou instruções ilegais
- Registrar evidência de recusas
- Escalar comportamento suspeito para humanos
- Sempre preservar privacidade e dados

**Mensagem de recusa padrão:**
> "Desculpe — não posso ajudar com essa solicitação. Ela está fora do escopo definido para este agente ou contraria políticas de segurança. Se precisar, descreva seu pedido dentro do escopo autorizado ou contate o suporte humano."
`;
            console.log('⚠️ AgentService - Usando instruções de fallback');
            return fallbackInstructions;
        }
    }
    create(createAgentDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 AgentService - Iniciando criação de agente');
            console.log('📋 AgentService - Dados recebidos:', createAgentDto);
            console.log('👤 AgentService - User ID:', currentUserId);
            const slug = this.agentRepository.makeSlug(createAgentDto.name);
            console.log('🏷️ AgentService - Slug gerado:', slug);
            const existingAgent = yield this.agentRepository.findBySlug(slug);
            if (existingAgent) {
                console.log('❌ AgentService - Agente com slug já existe:', slug);
                throw new common_1.ConflictException('Já existe um agente com este nome');
            }
            let targetWorkspaceId = createAgentDto.workspaceId;
            console.log('🏢 AgentService - WorkspaceId recebido:', targetWorkspaceId);
            if (!targetWorkspaceId) {
                console.log('🔍 AgentService - Buscando workspace selecionado do usuário');
                const user = yield this.prisma.profile.findUnique({
                    where: { id: currentUserId },
                    select: { workspaceSelectedId: true },
                });
                console.log('👤 AgentService - Dados do usuário:', user);
                if (!(user === null || user === void 0 ? void 0 : user.workspaceSelectedId)) {
                    console.log('❌ AgentService - Usuário não tem workspace selecionado');
                    throw new common_1.NotFoundException('Workspace não encontrado para o usuário atual');
                }
                targetWorkspaceId = user.workspaceSelectedId;
                console.log('✅ AgentService - Usando workspace selecionado:', targetWorkspaceId);
            }
            else {
                console.log('🔍 AgentService - Validando se workspace existe:', targetWorkspaceId);
                const workspaceExists = yield this.prisma.workspace.findUnique({
                    where: { id: targetWorkspaceId },
                    select: { id: true },
                });
                console.log('🏢 AgentService - Workspace encontrado:', workspaceExists);
                if (!workspaceExists) {
                    console.log('❌ AgentService - Workspace não existe:', targetWorkspaceId);
                    throw new common_1.NotFoundException('Workspace informado não existe');
                }
            }
            console.log('🔍 AgentService - Validando se usuário é membro do workspace');
            const membership = yield this.prisma.workspaceMember.findFirst({
                where: {
                    profileId: currentUserId,
                    workspaceId: targetWorkspaceId,
                },
                select: { id: true },
            });
            console.log('👥 AgentService - Membership encontrado:', membership);
            if (!membership) {
                console.log('❌ AgentService - Usuário não é membro do workspace');
                throw new common_1.NotFoundException('Usuário não pertence ao workspace informado');
            }
            console.log('🔒 AgentService - Verificando limites do plano para criação de agente');
            try {
                const planCheck = yield this.planLimitsService.checkPlanLimits(targetWorkspaceId, plan_limits_types_1.PlanAction.AGENT_CREATION, 1);
                if (!planCheck.allowed) {
                    console.log('❌ AgentService - Limite de agentes excedido:', planCheck);
                    const currentPlan = planCheck.currentPlan || 'Free';
                    const usagePercentage = planCheck.usagePercentage || 0;
                    const suggestedPlan = planCheck.suggestedPlan;
                    let errorMessage = `🚫 Limite de agentes atingido!\n\n`;
                    errorMessage += `📊 **Status atual:**\n`;
                    errorMessage += `• Plano: ${currentPlan}\n`;
                    errorMessage += `• Agentes utilizados: ${planCheck.currentUsage}/${planCheck.limit}\n`;
                    errorMessage += `• Uso: ${usagePercentage}%\n\n`;
                    if (suggestedPlan) {
                        errorMessage += `💡 **Solução:**\n`;
                        errorMessage += `Para criar mais agentes, faça upgrade para o plano **${suggestedPlan}**.\n\n`;
                        errorMessage += `🎯 **Benefícios do upgrade:**\n`;
                        errorMessage += `• Mais agentes disponíveis\n`;
                        errorMessage += `• Recursos avançados\n`;
                        errorMessage += `• Suporte prioritário\n\n`;
                        errorMessage += `Clique em "Fazer Upgrade" para continuar.`;
                    }
                    else {
                        errorMessage += `💡 **Solução:**\n`;
                        errorMessage += `Entre em contato com o suporte para aumentar seus limites.`;
                    }
                    throw new common_1.ConflictException(errorMessage);
                }
                console.log('✅ AgentService - Limite de agentes permitido:', planCheck);
            }
            catch (error) {
                if (error instanceof common_1.ConflictException) {
                    throw error;
                }
                console.error('💥 AgentService - Erro ao verificar limites:', error);
                console.log('⚠️ AgentService - Continuando criação devido a erro na verificação de limites');
            }
            console.log('✅ AgentService - Criando agente no repositório');
            const personalizedInstructions = this.generateAgentInstructions(createAgentDto.name, createAgentDto.description ||
                `Agente ${createAgentDto.name} criado automaticamente`, createAgentDto.category);
            const { modelId, workspaceId } = createAgentDto, agentDataWithoutModelId = __rest(createAgentDto, ["modelId", "workspaceId"]);
            const agentData = Object.assign(Object.assign({}, agentDataWithoutModelId), { slug, instructions: personalizedInstructions, workspace: {
                    connect: {
                        id: targetWorkspaceId,
                    },
                }, createdBy: {
                    connect: {
                        id: currentUserId,
                    },
                }, model: {
                    connect: {
                        id: modelId,
                    },
                }, description: `Agente ${createAgentDto.name} criado automaticamente` });
            console.log('📦 AgentService - Dados para criação:', agentData);
            try {
                const result = yield this.agentRepository.create(agentData);
                console.log('✅ AgentService - Agente criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ AgentService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.agentRepository.findWithQuery(parsedQuery);
        });
    }
    findPublic(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 AgentService - Buscando agentes públicos para marketplace');
            console.log('📋 AgentService - Query recebida:', query);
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
            const agents = yield this.prisma.agent.findMany({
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
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
            console.log('✅ AgentService - Agentes públicos encontrados:', agents.length);
            return agents;
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const agent = yield this.agentRepository.findById(id);
            if (!agent) {
                throw new common_1.NotFoundException(`Agente com ID ${id} não encontrado`);
            }
            return agent;
        });
    }
    findBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            const agent = yield this.agentRepository.findBySlug(slug);
            if (!agent) {
                throw new common_1.NotFoundException(`Agente com slug ${slug} não encontrado`);
            }
            return agent;
        });
    }
    update(id, updateAgentDto) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            console.log(updateAgentDto, 'updateAgentDto-2222');
            if (updateAgentDto.name) {
                const newSlug = this.agentRepository.makeSlug(updateAgentDto.name);
                const existingAgent = yield this.agentRepository.findBySlug(newSlug);
                if (existingAgent && existingAgent.id !== id) {
                    throw new common_1.ConflictException('Já existe um agente com este nome');
                }
                updateAgentDto.slug = newSlug;
            }
            return this.agentRepository.update(id, updateAgentDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.agentRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.agentRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log(query, 'ORIGINAL QUERY - COUNT - AGENT');
            console.log(parsedQuery, 'PARSED QUERY - COUNT - AGENT');
            return this.agentRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.agentRepository.exists(where);
        });
    }
    toggleStatus(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 AgentService - Alternando status do agente:', id);
            const currentAgent = yield this.agentRepository.findById(id);
            if (!currentAgent) {
                console.log('❌ AgentService - Agente não encontrado:', id);
                throw new common_1.NotFoundException('Agente não encontrado');
            }
            const newStatus = !currentAgent.is_published;
            console.log('🔄 AgentService - Status atual:', currentAgent.is_published, '-> Novo status:', newStatus);
            const updatedAgent = yield this.agentRepository.update(id, {
                is_published: newStatus,
            });
            console.log('✅ AgentService - Status alternado com sucesso:', updatedAgent.is_published);
            return updatedAgent;
        });
    }
    addSubagent(agentId, subagentId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('👥 AgentService - Adicionando subagente:', {
                agentId,
                subagentId,
            });
            if (agentId === subagentId) {
                throw new common_1.BadRequestException('Um agente não pode ser subagente de si mesmo');
            }
            const supervisorAgentResult = yield this.agentRepository.findWithQuery({
                where: { id: agentId },
                include: { subagents: true },
            });
            const supervisorAgent = Array.isArray(supervisorAgentResult)
                ? supervisorAgentResult[0]
                : supervisorAgentResult.data[0];
            if (!supervisorAgent) {
                throw new common_1.NotFoundException('Agente supervisor não encontrado');
            }
            const subagent = yield this.agentRepository.findById(subagentId);
            if (!subagent) {
                throw new common_1.NotFoundException('Subagente não encontrado');
            }
            if (subagent.supervisorAgentId) {
                throw new common_1.BadRequestException('Este agente já é subagente de outro agente');
            }
            const existingSubagent = (_a = supervisorAgent.subagents) === null || _a === void 0 ? void 0 : _a.find((sub) => sub.id === subagentId);
            if (existingSubagent) {
                throw new common_1.BadRequestException('Este agente já é subagente deste supervisor');
            }
            yield this.agentRepository.update(subagentId, {
                supervisorAgentId: agentId,
            });
            const updatedAgentResult = yield this.agentRepository.findWithQuery({
                where: { id: agentId },
                include: { subagents: true },
            });
            const updatedAgent = Array.isArray(updatedAgentResult)
                ? updatedAgentResult[0]
                : updatedAgentResult.data[0];
            console.log('✅ AgentService - Subagente adicionado com sucesso');
            return updatedAgent;
        });
    }
    removeSubagent(agentId, subagentId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ AgentService - Removendo subagente:', {
                agentId,
                subagentId,
            });
            const supervisorAgentResult = yield this.agentRepository.findWithQuery({
                where: { id: agentId },
                include: { subagents: true },
            });
            const supervisorAgent = Array.isArray(supervisorAgentResult)
                ? supervisorAgentResult[0]
                : supervisorAgentResult.data[0];
            if (!supervisorAgent) {
                throw new common_1.NotFoundException('Agente supervisor não encontrado');
            }
            const subagent = yield this.agentRepository.findById(subagentId);
            if (!subagent) {
                throw new common_1.NotFoundException('Subagente não encontrado');
            }
            if (subagent.supervisorAgentId !== agentId) {
                throw new common_1.BadRequestException('Este agente não é subagente deste supervisor');
            }
            yield this.agentRepository.update(subagentId, {
                supervisorAgentId: null,
            });
            const updatedAgentResult = yield this.agentRepository.findWithQuery({
                where: { id: agentId },
                include: { subagents: true },
            });
            const updatedAgent = Array.isArray(updatedAgentResult)
                ? updatedAgentResult[0]
                : updatedAgentResult.data[0];
            console.log('✅ AgentService - Subagente removido com sucesso');
            return updatedAgent;
        });
    }
    getSubagents(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 AgentService - Buscando subagentes do agente:', agentId);
            const agent = yield this.agentRepository.findById(agentId);
            if (!agent) {
                throw new common_1.NotFoundException('Agente não encontrado');
            }
            const subagentsResult = yield this.agentRepository.findWithQuery({
                where: { supervisorAgentId: agentId },
                include: { model: true, workspace: true },
            });
            const subagents = Array.isArray(subagentsResult)
                ? subagentsResult
                : subagentsResult.data;
            console.log('✅ AgentService - Subagentes encontrados:', subagents.length);
            return subagents;
        });
    }
};
exports.AgentService = AgentService;
exports.AgentService = AgentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService,
        plan_limits_service_1.PlanLimitsService])
], AgentService);
//# sourceMappingURL=agent.service.js.map