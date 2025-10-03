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
exports.ToolService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ToolService = class ToolService {
    constructor(toolRepository, queryParserService, prisma) {
        this.toolRepository = toolRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createToolDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🚀 ToolService - Iniciando criação de tool');
            console.log('📋 ToolService - Dados recebidos:', createToolDto);
            console.log('👤 ToolService - User ID:', currentUserId);
            const slug = this.toolRepository.makeSlug(createToolDto.name);
            console.log('🏷️ ToolService - Slug gerado:', slug);
            const existingTool = yield this.toolRepository.findBySlug(slug);
            if (existingTool) {
                console.log('❌ ToolService - Tool com slug já existe:', slug);
                throw new common_1.ConflictException('Já existe uma tool com este nome');
            }
            console.log('🔍 ToolService - Validando agente:', createToolDto.agentId);
            const agent = yield this.prisma.agent.findUnique({
                where: { id: createToolDto.agentId },
                select: {
                    id: true,
                    workspaceId: true,
                    createdById: true,
                },
            });
            if (!agent) {
                console.log('❌ ToolService - Agente não encontrado');
                throw new common_1.NotFoundException('Agente informado não existe');
            }
            if (agent.createdById !== currentUserId) {
                console.log('🔍 ToolService - Verificando permissões no workspace');
                const membership = yield this.prisma.workspaceMember.findFirst({
                    where: {
                        profileId: currentUserId,
                        workspaceId: agent.workspaceId,
                    },
                    select: { id: true },
                });
                if (!membership) {
                    console.log('❌ ToolService - Usuário não tem permissão');
                    throw new common_1.NotFoundException('Usuário não tem permissão para criar tools neste agente');
                }
            }
            console.log('✅ ToolService - Criando tool no repositório');
            const toolData = Object.assign(Object.assign({}, createToolDto), { slug, config: createToolDto.config || {}, isActive: (_a = createToolDto.isActive) !== null && _a !== void 0 ? _a : true });
            console.log('📦 ToolService - Dados para criação:', toolData);
            try {
                const result = yield this.toolRepository.create(toolData);
                console.log('✅ ToolService - Tool criada com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ ToolService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.toolRepository.findWithQuery(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const tool = yield this.toolRepository.findById(id);
            if (!tool) {
                throw new common_1.NotFoundException(`Tool com ID ${id} não encontrada`);
            }
            return tool;
        });
    }
    findBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            const tool = yield this.toolRepository.findBySlug(slug);
            if (!tool) {
                throw new common_1.NotFoundException(`Tool com slug ${slug} não encontrada`);
            }
            return tool;
        });
    }
    findByAgent(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            const agent = yield this.prisma.agent.findUnique({
                where: { id: agentId },
                select: { id: true },
            });
            if (!agent) {
                throw new common_1.NotFoundException(`Agente com ID ${agentId} não encontrado`);
            }
            return this.prisma.tool.findMany({
                where: { agentId },
                orderBy: { createdAt: 'desc' },
            });
        });
    }
    update(id, updateToolDto) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            console.log('🔄 ToolService - Atualizando tool:', id, updateToolDto);
            if (updateToolDto.name) {
                const newSlug = this.toolRepository.makeSlug(updateToolDto.name);
                const existingTool = yield this.toolRepository.findBySlug(newSlug);
                if (existingTool && existingTool.id !== id) {
                    throw new common_1.ConflictException('Já existe uma tool com este nome');
                }
                updateToolDto.slug = newSlug;
            }
            return this.toolRepository.update(id, updateToolDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.toolRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.toolRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.toolRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.toolRepository.exists(where);
        });
    }
    toggleStatus(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 ToolService - Alternando status da tool:', id);
            const currentTool = yield this.toolRepository.findById(id);
            if (!currentTool) {
                console.log('❌ ToolService - Tool não encontrada:', id);
                throw new common_1.NotFoundException('Tool não encontrada');
            }
            const newStatus = !currentTool.isActive;
            console.log('🔄 ToolService - Status atual:', currentTool.isActive, '-> Novo status:', newStatus);
            const updatedTool = yield this.toolRepository.update(id, {
                isActive: newStatus,
            });
            console.log('✅ ToolService - Status alternado com sucesso:', updatedTool.isActive);
            return updatedTool;
        });
    }
    findByType(type) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma.tool.findMany({
                where: { type: type },
                orderBy: { createdAt: 'desc' },
            });
        });
    }
    findActive() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma.tool.findMany({
                where: { isActive: true },
                orderBy: { createdAt: 'desc' },
            });
        });
    }
};
exports.ToolService = ToolService;
exports.ToolService = ToolService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], ToolService);
//# sourceMappingURL=tool.service.js.map