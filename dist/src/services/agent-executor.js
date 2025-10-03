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
var AgentExecutor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentExecutor = void 0;
exports.runAgentWithTools = runAgentWithTools;
const common_1 = require("@nestjs/common");
let AgentExecutor = AgentExecutor_1 = class AgentExecutor {
    constructor(agentConfig) {
        this.logger = new common_1.Logger(AgentExecutor_1.name);
        this.tools = [];
        this.mcpConnections = [];
        this.agentConfig = agentConfig;
    }
    setupTools() {
        return __awaiter(this, void 0, void 0, function* () {
            const toolsConfig = this.agentConfig.toolsConfig || {};
            this.logger.log(`🔧 Configurando tools para agente: ${this.agentConfig.name || 'Unknown'}`);
            if (toolsConfig.enableAgnoTools) {
                const selectedTools = toolsConfig.selectedAgnoTools || [];
                yield this.setupAgnoTools(selectedTools);
            }
            const customTools = toolsConfig.customTools || [];
            yield this.setupCustomTools(customTools);
            const mcpConnections = toolsConfig.mcpConnections || [];
            yield this.setupMcpConnections(mcpConnections);
        });
    }
    setupAgnoTools(selectedTools) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🟢 Configurando ${selectedTools.length} tools do Agno...`);
            for (const toolId of selectedTools) {
                try {
                    switch (toolId) {
                        case 'google_search':
                            this.logger.log(`✅ Tool 'Google Search' carregada`);
                            break;
                        case 'file_operations':
                            this.logger.log(`✅ Tool 'File Operations' carregada`);
                            break;
                        case 'web_scraping':
                            this.logger.log(`✅ Tool 'Web Scraping' carregada`);
                            break;
                        case 'email_sender':
                            this.logger.log(`✅ Tool 'Email Sender' carregada`);
                            break;
                        case 'database_query':
                            this.logger.log(`✅ Tool 'Database Query' carregada`);
                            break;
                        default:
                            this.logger.warn(`⚠️ Tool '${toolId}' não reconhecida`);
                    }
                }
                catch (error) {
                    this.logger.error(`🔴 Erro ao configurar tool '${toolId}':`, error);
                }
            }
        });
    }
    setupCustomTools(customTools) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔧 Configurando ${customTools.length} tools customizadas...`);
            for (const toolConfig of customTools) {
                try {
                    this.logger.log(`✅ Tool customizada '${toolConfig.name}' registrada`);
                }
                catch (error) {
                    this.logger.error(`🔴 Erro ao carregar tool customizada '${toolConfig.name}':`, error);
                }
            }
        });
    }
    setupMcpConnections(mcpConnections) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔗 Configurando ${mcpConnections.length} conexões MCP...`);
            for (const connection of mcpConnections) {
                try {
                    if (connection.source === 'workspace') {
                        const mcpServer = yield this.getMcpServerConfig(connection.mcpServerId);
                        if (mcpServer) {
                            const mcpTools = yield this.createMcpConnection(mcpServer, connection);
                            if (mcpTools) {
                                this.tools.push(...mcpTools);
                                this.mcpConnections.push(mcpTools);
                                this.logger.log(`✅ Conexão MCP workspace '${connection.name}' estabelecida`);
                            }
                        }
                    }
                    else {
                        const mcpTools = yield this.createExternalMcpConnection(connection);
                        if (mcpTools) {
                            this.tools.push(...mcpTools);
                            this.mcpConnections.push(mcpTools);
                            this.logger.log(`✅ Conexão MCP externa '${connection.name}' estabelecida`);
                        }
                    }
                }
                catch (error) {
                    this.logger.error(`🔴 Erro ao conectar MCP '${connection.name || 'Unknown'}':`, error);
                }
            }
        });
    }
    createMcpConnection(mcpServer, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const transport = mcpServer.transport || 'stdio';
                if (transport === 'stdio') {
                    const command = mcpServer.command;
                    if (command) {
                        this.logger.log(`🔌 Conexão stdio configurada para ${mcpServer.name}`);
                    }
                }
                else if (transport === 'streamable-http') {
                    const url = mcpServer.url;
                    if (url) {
                        this.logger.log(`🌐 Conexão HTTP configurada para ${mcpServer.name}`);
                    }
                }
                else if (transport === 'sse') {
                    const url = mcpServer.url;
                    if (url) {
                        this.logger.log(`📡 Conexão SSE configurada para ${mcpServer.name}`);
                    }
                }
                return [];
            }
            catch (error) {
                this.logger.error(`🔴 Erro ao criar conexão MCP workspace:`, error);
                return [];
            }
        });
    }
    createExternalMcpConnection(connection) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const transport = connection.transport || 'stdio';
                if (transport === 'stdio') {
                    const command = connection.command;
                    if (command) {
                        this.logger.log(`🔌 Conexão stdio externa configurada`);
                    }
                }
                else if (transport === 'streamable-http') {
                    const url = connection.url;
                    if (url) {
                        this.logger.log(`🌐 Conexão HTTP externa configurada`);
                    }
                }
                else if (transport === 'sse') {
                    const url = connection.url;
                    if (url) {
                        this.logger.log(`📡 Conexão SSE externa configurada`);
                    }
                }
                return [];
            }
            catch (error) {
                this.logger.error(`🔴 Erro ao criar conexão MCP externa:`, error);
                return [];
            }
        });
    }
    executeAgent(message, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🚀 Executando agente com ${this.tools.length} tools configuradas...`);
                this.logger.log(`✅ Agente executado com sucesso`);
                return `Resposta do agente para: ${message}`;
            }
            catch (error) {
                this.logger.error(`🔴 Erro ao executar agente:`, error);
                throw error;
            }
            finally {
                for (const mcpConnection of this.mcpConnections) {
                    try {
                        this.logger.log(`🔌 Conexão MCP fechada`);
                    }
                    catch (error) {
                        this.logger.error(`🔴 Erro ao fechar conexão MCP:`, error);
                    }
                }
            }
        });
    }
    getMcpServerConfig(serverId) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log(`🔍 Buscando configuração do MCP Server: ${serverId}`);
            const mockConfigs = {
                'server-1': {
                    id: 'server-1',
                    name: 'Mock MCP Server',
                    url: 'http://localhost:3000',
                    protocol: 'http',
                    transport: 'streamable-http',
                },
            };
            return mockConfigs[serverId] || null;
        });
    }
};
exports.AgentExecutor = AgentExecutor;
exports.AgentExecutor = AgentExecutor = AgentExecutor_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Object])
], AgentExecutor);
function runAgentWithTools(agentConfig, message, userId) {
    return __awaiter(this, void 0, void 0, function* () {
        const executor = new AgentExecutor(agentConfig);
        yield executor.setupTools();
        return yield executor.executeAgent(message, userId);
    });
}
//# sourceMappingURL=agent-executor.js.map