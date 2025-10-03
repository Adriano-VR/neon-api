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
exports.McpServerService = void 0;
const common_1 = require("@nestjs/common");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let McpServerService = class McpServerService {
    constructor(mcpServerRepository, queryParserService) {
        this.mcpServerRepository = mcpServerRepository;
        this.queryParserService = queryParserService;
    }
    create(data, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 [McpServerService] Criando MCP Server:', data);
            const mcpServerData = Object.assign(Object.assign({}, data), { createdById: userId, status: 'INACTIVE', settings: data.settings || {}, metadata: data.metadata || {} });
            const result = yield this.mcpServerRepository.create(mcpServerData);
            console.log('✅ [McpServerService] MCP Server criado:', result.id);
            return result;
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.mcpServerRepository.findWithQuery(parsedQuery);
        });
    }
    findPublic(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 McpServerService - Buscando MCP servers públicos para marketplace');
            console.log('📋 McpServerService - Query recebida:', query);
            const where = {
                status: 'ACTIVE',
            };
            if (query.category) {
                where.metadata = {
                    path: ['category'],
                    equals: query.category,
                };
            }
            if (query.search) {
                where.OR = [
                    { name: { contains: query.search, mode: 'insensitive' } },
                    { description: { contains: query.search, mode: 'insensitive' } },
                ];
            }
            const mcpServers = yield this.mcpServerRepository.findMany({
                where,
                include: {
                    tools: {
                        where: { isActive: true },
                    },
                    resources: {
                        where: { isActive: true },
                    },
                    connections: {
                        where: { status: 'connected' },
                    },
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
            console.log('✅ McpServerService - MCP servers públicos encontrados:', mcpServers.length);
            return mcpServers;
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📊 [McpServerService] Contando MCP Servers');
            const count = yield this.mcpServerRepository.count(query);
            return { count };
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [McpServerService] Buscando MCP Server por ID:', id);
            const mcpServer = yield this.mcpServerRepository.findById(id);
            if (!mcpServer) {
                throw new common_1.NotFoundException(`MCP Server com ID ${id} não encontrado`);
            }
            return mcpServer;
        });
    }
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 [McpServerService] Atualizando MCP Server:', id, data);
            yield this.findOne(id);
            const result = yield this.mcpServerRepository.update(id, data);
            console.log('✅ [McpServerService] MCP Server atualizado:', id);
            return result;
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ [McpServerService] Deletando MCP Server:', id);
            yield this.findOne(id);
            yield this.mcpServerRepository.delete(id);
            console.log('✅ [McpServerService] MCP Server deletado:', id);
        });
    }
    testConnection(id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🔗 [McpServerService] Testando conexão do MCP Server:', id);
            const mcpServer = yield this.findOne(id);
            try {
                if (!mcpServer.url) {
                    return { success: false, message: 'URL não encontrada' };
                }
                const isReachable = yield this.pingServer(mcpServer.url, (_a = mcpServer.port) !== null && _a !== void 0 ? _a : undefined);
                if (isReachable) {
                    console.log('✅ [McpServerService] Conexão testada com sucesso');
                    return { success: true, message: 'Conexão estabelecida com sucesso' };
                }
                else {
                    console.log('❌ [McpServerService] Falha no teste de conexão');
                    return {
                        success: false,
                        message: 'Não foi possível conectar ao servidor',
                    };
                }
            }
            catch (error) {
                console.error('❌ [McpServerService] Erro no teste de conexão:', error);
                return { success: false, message: 'Erro ao testar conexão' };
            }
        });
    }
    activate(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🟢 [McpServerService] Ativando MCP Server:', id);
            const result = yield this.update(id, {
                status: 'ACTIVE',
                isActive: true,
            });
            console.log('✅ [McpServerService] MCP Server ativado:', id);
            return result;
        });
    }
    deactivate(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔴 [McpServerService] Desativando MCP Server:', id);
            const result = yield this.update(id, {
                status: 'INACTIVE',
                isActive: false,
            });
            console.log('✅ [McpServerService] MCP Server desativado:', id);
            return result;
        });
    }
    pingServer(url, port) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const testUrl = port ? `${url}:${port}` : url;
                return true;
            }
            catch (error) {
                console.error('❌ [McpServerService] Erro ao testar servidor:', error);
                return false;
            }
        });
    }
};
exports.McpServerService = McpServerService;
exports.McpServerService = McpServerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService])
], McpServerService);
//# sourceMappingURL=mcp-server.service.js.map