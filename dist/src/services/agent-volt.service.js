"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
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
var AgentVoltService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentVoltService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const is_object_empty_1 = require("../utils/is-object-empty");
let AgentVoltService = AgentVoltService_1 = class AgentVoltService {
    constructor() {
        this.logger = new common_1.Logger(AgentVoltService_1.name);
        this.agentVoltBaseUrl = process.env.AGENTVOLT_BASE_URL || 'http://localhost:3141';
        this.initializedAgents = new Set();
    }
    isAgentInitialized(agentSlug) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.initializedAgents.has(agentSlug);
        });
    }
    initializeAgent(agentConfig) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🚀 Inicializando agente ${agentConfig.slug} no AgentVolt...`);
                const isConnected = yield this.testConnection();
                if (!isConnected) {
                    throw new Error('AgentVolt não está disponível');
                }
                const response = yield axios_1.default.get(`${this.agentVoltBaseUrl}/agents`, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });
                if (response.status !== 200) {
                    throw new Error(`Falha ao verificar agentes: ${response.status} ${response.statusText}`);
                }
                const result = response.data;
                const agentExists = result.data.some((agent) => agent.id === agentConfig.slug);
                if (!agentExists) {
                    this.logger.warn(`⚠️ Agente ${agentConfig.slug} não encontrado no VoltAgent. Usando dynamic-agent como fallback.`);
                    agentConfig.slug = 'dynamic-agent';
                }
                this.initializedAgents.add(agentConfig.slug);
                this.logger.log(`✅ Agente ${agentConfig.slug} está disponível no AgentVolt`);
                return true;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao inicializar agente ${agentConfig.slug}:`, error);
                return false;
            }
        });
    }
    streamWithAgentVolt(agentSlug_1, message_1, userId_1, conversationId_1, agentConfig_1) {
        return __awaiter(this, arguments, void 0, function* (agentSlug, message, userId, conversationId, agentConfig, options = {}) {
            try {
                const agentsResponse = yield axios_1.default.get(`${this.agentVoltBaseUrl}/agents`, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });
                if (agentsResponse.status !== 200) {
                    throw new Error(`Falha ao verificar agentes: ${agentsResponse.status} ${agentsResponse.statusText}`);
                }
                const agentsResult = agentsResponse.data;
                const agentExists = agentsResult.data.some((agent) => agent.id === agentSlug);
                let actualAgentSlug = agentSlug;
                if (!agentExists) {
                    this.logger.warn(`⚠️ Agente ${agentSlug} não encontrado no VoltAgent. Usando dynamic-agent com instruções personalizadas.`);
                    actualAgentSlug = 'dynamic-agent';
                }
                this.logger.log(`🤖 Enviando mensagem para agente ${actualAgentSlug} no AgentVolt...`);
                const userMessage = {
                    id: userId,
                    role: 'user',
                    parts: [
                        {
                            type: 'text',
                            text: message || '',
                        }
                    ]
                };
                const payload = {
                    input: [userMessage],
                    options: {
                        userId,
                        conversationId,
                        contextLimit: options.contextLimit || 10,
                        temperature: options.temperature || 0.7,
                        maxTokens: options.maxTokens || 1000,
                    },
                };
                if (!agentExists && agentConfig) {
                    payload.systemInstructions = agentConfig.instructions;
                    payload.agentName = agentConfig.name;
                    payload.agentDescription = agentConfig.description;
                    const wuzapiCredentials = agentConfig.credentials && agentConfig.credentials.length > 0
                        ? agentConfig.credentials.find((credential) => { var _a; return ((_a = credential.mcpServer) === null || _a === void 0 ? void 0 : _a.id) === 'whatsapp-mcp-server'; })
                        : null;
                    const token = wuzapiCredentials &&
                        wuzapiCredentials.settings &&
                        typeof wuzapiCredentials.settings === 'object' &&
                        'token' in wuzapiCredentials.settings
                        ? wuzapiCredentials.settings.token
                        : null;
                    let mcpServers = agentConfig.mcpServers || {};
                    if (mcpServers &&
                        !(0, is_object_empty_1.isObjectEmpty)(mcpServers) &&
                        agentConfig.mcpServers.servers['whatsapp-mcp-server'] &&
                        token) {
                        const whatsappServerConfig = Object.assign({}, agentConfig.mcpServers.servers['whatsapp-mcp-server']);
                        whatsappServerConfig.requestInit = {
                            headers: {
                                token: token,
                            },
                        };
                        console.log(whatsappServerConfig, `whatsappServerConfig2222`);
                        mcpServers = {
                            servers: Object.assign(Object.assign({}, agentConfig.mcpServers.servers), { 'whatsapp-mcp-server': whatsappServerConfig }),
                        };
                        console.log(mcpServers, `mcpServers-modified`);
                        if (mcpServers.servers &&
                            mcpServers.servers['whatsapp-mcp-server'] &&
                            mcpServers.servers['whatsapp-mcp-server'].requestInit &&
                            mcpServers.servers['whatsapp-mcp-server'].requestInit.headers &&
                            mcpServers.servers['whatsapp-mcp-server'].requestInit.headers.token) {
                            console.log(mcpServers.servers['whatsapp-mcp-server'], `mcpServers.servers["whatsapp-mcp-server"]22`);
                        }
                    }
                    payload.options.context = {
                        name: agentConfig.name,
                        description: agentConfig.description,
                        instructions: agentConfig.instructions,
                        model: agentConfig.model || {},
                        tools: agentConfig.tools || [],
                        mcpServers: mcpServers,
                        subagents: agentConfig.subagents.map((subagent) => ({
                            name: subagent.name,
                            description: subagent.description,
                            instructions: subagent.instructions,
                            model: subagent.model || {},
                            tools: subagent.tools || [],
                        })),
                        storage: agentConfig.vectorStore || {}
                    };
                    console.log(payload.options.context, `payload.options.context`);
                    this.logger.log(`📝 Incluindo instruções personalizadas para agente ${agentSlug}: ${agentConfig.instructions.substring(0, 100)}...`);
                    this.logger.log(`🔧 Configuração completa do agente incluída no payload`);
                }
                const response = yield axios_1.default.post(`${this.agentVoltBaseUrl}/agents/${actualAgentSlug}/chat`, payload, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    responseType: 'stream',
                    timeout: 300000,
                });
                if (response.status !== 200) {
                    throw new Error(`Erro no AgentVolt: ${response.status} ${response.statusText}`);
                }
                if (!response.data) {
                    throw new Error('Resposta do AgentVolt não contém data stream');
                }
                return response.data;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao fazer stream com AgentVolt:`, error);
                throw error;
            }
        });
    }
    voltAgentAgentText(agentSlug_1, message_1, userId_1, conversationId_1, agentConfig_1) {
        return __awaiter(this, arguments, void 0, function* (agentSlug, message, userId, conversationId, agentConfig, options = {}) {
            var _a;
            try {
                console.log('Eviando Mensagem para o AgentVolt Text');
                const payload = {
                    input: message,
                    options: {
                        userId,
                        conversationId,
                        contextLimit: options.contextLimit || 10,
                        temperature: options.temperature || 0.7,
                        maxTokens: options.maxTokens || 1000,
                    },
                };
                payload.options.context = {
                    name: agentConfig.name,
                    description: agentConfig.description,
                    instructions: agentConfig.instructions,
                    model: agentConfig.model || {},
                    tools: agentConfig.tools || [],
                    mcpServers: agentConfig.mcpServers || {},
                };
                console.log('Payload AgentVolt Text', payload);
                const url = `${this.agentVoltBaseUrl}/agents/${agentSlug}/text`;
                console.log('URL AgentVolt Text', url);
                const response = yield axios_1.default.post(url, payload, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 60000,
                });
                const responseJson = response.data;
                console.log('Response AgentVolt Text', responseJson);
                if (response.status !== 200) {
                    throw new Error(`Erro no AgentVolt: ${response.status} ${response.statusText}`);
                }
                return responseJson;
            }
            catch (error) {
                console.log('Error AgentVolt Text', error);
                if (error.code === 'ECONNABORTED' || ((_a = error.message) === null || _a === void 0 ? void 0 : _a.includes('timeout'))) {
                    throw new Error('Timeout: AgentVolt não respondeu em 60 segundos');
                }
                if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
                    throw new Error('Erro de conectividade: AgentVolt não está disponível');
                }
                throw error;
            }
        });
    }
    testConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const response = yield axios_1.default.get(`${this.agentVoltBaseUrl}/agents`, {
                    timeout: 5000,
                });
                return response.status === 200;
            }
            catch (error) {
                this.logger.warn(`⚠️ AgentVolt não está disponível: ${error.message}`);
                return false;
            }
        });
    }
};
exports.AgentVoltService = AgentVoltService;
exports.AgentVoltService = AgentVoltService = AgentVoltService_1 = __decorate([
    (0, common_1.Injectable)()
], AgentVoltService);
//# sourceMappingURL=agent-volt.service.js.map