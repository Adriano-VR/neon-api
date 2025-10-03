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
var AgnoAgentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgnoAgentService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("axios");
const prisma_service_1 = require("../../../prisma/prisma.service");
const crypto_1 = require("../../../utils/crypto");
let AgnoAgentService = AgnoAgentService_1 = class AgnoAgentService {
    constructor(configService, prisma, cryptoService) {
        this.configService = configService;
        this.prisma = prisma;
        this.cryptoService = cryptoService;
        this.logger = new common_1.Logger(AgnoAgentService_1.name);
        const agnoBaseUrl = this.configService.get('AGNO_BASE_URL', 'http://localhost:8080');
        this.axiosInstance = axios_1.default.create({
            baseURL: agnoBaseUrl,
            timeout: 120000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
        this.axiosInstance.interceptors.request.use((config) => {
            var _a;
            this.logger.log(`🚀 Requisição para Agno: ${(_a = config.method) === null || _a === void 0 ? void 0 : _a.toUpperCase()} ${config.url}`, {
                url: config.url,
                method: config.method,
                data: config.data
                    ? JSON.stringify(config.data).substring(0, 200) + '...'
                    : undefined,
            });
            return config;
        }, (error) => {
            this.logger.error('❌ Erro na requisição para Agno', {
                error: error.message,
            });
            return Promise.reject(new Error(error.message));
        });
        this.axiosInstance.interceptors.response.use((response) => {
            this.logger.log(`✅ Resposta do Agno: ${response.status}`, {
                url: response.config.url,
                status: response.status,
                data: response.data
                    ? JSON.stringify(response.data).substring(0, 200) + '...'
                    : undefined,
            });
            return response;
        }, (error) => {
            var _a, _b, _c;
            this.logger.error('❌ Erro na resposta do Agno', {
                url: (_a = error.config) === null || _a === void 0 ? void 0 : _a.url,
                status: (_b = error.response) === null || _b === void 0 ? void 0 : _b.status,
                message: error.message,
                data: (_c = error.response) === null || _c === void 0 ? void 0 : _c.data,
            });
            return Promise.reject(new Error(error.message));
        });
    }
    generateAgentResponse(agent, message) {
        const instructions = agent.instructions || 'Responda de forma amigável e útil.';
        if (instructions.toLowerCase().includes('piada')) {
            const piadas = [
                'Por que o livro de matemática está triste? Porque tem muitos problemas! 😄',
                'O que o zero disse para o oito? Bonito cinto! 😂',
                'Por que o computador foi ao médico? Porque estava com vírus! 🤖',
                'Qual é o contrário de volátil? Vem cá sobrinho! 😆',
                'Por que o pinheiro não se perde? Porque ele tem uma pinha! 🌲',
            ];
            return piadas[Math.floor(Math.random() * piadas.length)];
        }
        if (message.toLowerCase().includes('olá') ||
            message.toLowerCase().includes('oi')) {
            return `Olá! Sou o ${agent.name}. Como posso ajudá-lo hoje? 😊`;
        }
        return `Olá! Sou o ${agent.name}. ${instructions} Estou aqui para ajudá-lo! 🤖`;
    }
    getModelAndApiKey(agent) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            try {
                const model = yield this.prisma.model.findUnique({
                    where: { id: agent.modelId },
                    include: {
                        provider: {
                            select: {
                                slug: true,
                                settings: true,
                            },
                        },
                    },
                });
                if (!model || !model.provider) {
                    this.logger.warn(`⚠️ Modelo ou provider não encontrado para: ${agent.modelId}`);
                    return null;
                }
                const provider = model.provider;
                if (!provider.settings) {
                    this.logger.warn(`⚠️ Provider sem configurações: ${provider.slug}`);
                    return null;
                }
                const settings = provider.settings;
                let apiKey;
                if (model.slug.includes('glm')) {
                    apiKey = ((_a = settings.zai) === null || _a === void 0 ? void 0 : _a.apiKey) || settings.apiKey;
                    if (!apiKey) {
                        this.logger.warn(`⚠️ API key Z-AI não encontrada nas configurações do provider: ${provider.slug}`);
                        return null;
                    }
                    this.logger.log(`🔑 API key Z-AI obtida para modelo: ${model.slug}`);
                }
                else if (model.slug.includes('gpt') || model.slug.includes('openai')) {
                    apiKey = ((_b = settings.openai) === null || _b === void 0 ? void 0 : _b.apiKey) || settings.apiKey;
                    if (!apiKey) {
                        this.logger.warn(`⚠️ API key OpenAI não encontrada nas configurações do provider: ${provider.slug}`);
                        return null;
                    }
                    this.logger.log(`🔑 API key OpenAI obtida para modelo: ${model.slug}`);
                }
                else if (model.slug.includes('gemini')) {
                    apiKey = ((_c = settings.gemini) === null || _c === void 0 ? void 0 : _c.apiKey) || settings.apiKey;
                    if (!apiKey) {
                        this.logger.warn(`⚠️ API key Gemini não encontrada nas configurações do provider: ${provider.slug}`);
                        return null;
                    }
                    this.logger.log(`🔑 API key Gemini obtida para modelo: ${model.slug}`);
                }
                else {
                    apiKey = settings.apiKey;
                    if (!apiKey) {
                        this.logger.warn(`⚠️ API key não encontrada nas configurações do provider: ${provider.slug}`);
                        return null;
                    }
                    this.logger.log(`🔑 API key genérica obtida para modelo: ${model.slug}`);
                }
                return {
                    modelSlug: model.slug,
                    apiKey: apiKey,
                };
            }
            catch (error) {
                this.logger.error(`❌ Erro ao buscar modelo e API key: ${error.message}`);
                return null;
            }
        });
    }
    executeAgent(message, sessionId, agent, contactId, credentialId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f;
            let modelInfo = null;
            try {
                this.logger.log(`🤖 Executando agente: ${agent.name}`, {
                    agentId: agent.id,
                    agentSlug: agent.slug,
                    sessionId,
                    contactId,
                    messageLength: message.length,
                });
                modelInfo = yield this.getModelAndApiKey(agent);
                if (!modelInfo) {
                    this.logger.warn(`⚠️ Não foi possível obter modelo e API key para o agente: ${agent.name}`);
                    throw new Error('Modelo ou API key não encontrados');
                }
                this.logger.log(`🔧 Usando modelo: ${modelInfo.modelSlug}`, {
                    agentId: agent.id,
                    modelSlug: modelInfo.modelSlug,
                });
                const agnoPayload = {
                    session_id: sessionId,
                    sender: {
                        entity: 'CONTACT',
                        identifier: contactId,
                        app: 'WHATSAPP_API',
                    },
                    destination: {
                        entity: 'AGENT',
                        identifier: agent.id,
                        app: 'AGENT',
                    },
                    content: {
                        type: 'text',
                        payload: {
                            text: message,
                        },
                    },
                    metadata: {
                        credentialId,
                        agentId: agent.id,
                        agentSlug: agent.slug,
                        timestamp: new Date().toISOString(),
                    },
                    timestamp: new Date().toISOString(),
                    agent: {
                        id: agent.id,
                        slug: agent.slug,
                        name: agent.name,
                        instructions: agent.instructions,
                        currentModelId: agent.currentModelId,
                        workspaceId: agent.workspaceId,
                        provider: modelInfo.modelSlug.includes('glm') ? 'zai' : 'gemini',
                        model: modelInfo.modelSlug.includes('glm-4-5')
                            ? 'glm-4.5'
                            : modelInfo.modelSlug,
                        api_key: modelInfo.apiKey,
                        base_url: modelInfo.modelSlug.includes('glm')
                            ? 'https://api.z.ai/api/paas/v4'
                            : undefined,
                    },
                };
                const response = yield this.axiosInstance.post('/api/v1/webhook/whatsapp/webhook', agnoPayload);
                const responseText = ((_b = (_a = response.data.content) === null || _a === void 0 ? void 0 : _a.payload) === null || _b === void 0 ? void 0 : _b.text) || '';
                if (responseText.includes('Erro ao processar mensagem') ||
                    responseText.includes('User not found')) {
                    throw new Error(responseText);
                }
                this.logger.log(`✅ Agente executado com sucesso`, {
                    agentId: agent.id,
                    responseLength: ((_e = (_d = (_c = response.data.content) === null || _c === void 0 ? void 0 : _c.payload) === null || _d === void 0 ? void 0 : _d.text) === null || _e === void 0 ? void 0 : _e.length) || 0,
                    sessionId,
                });
                return response.data;
            }
            catch (error) {
                this.logger.error('❌ Erro ao executar agente no Agno', {
                    agentId: agent.id,
                    agentSlug: agent.slug,
                    sessionId,
                    error: error.message,
                    response: (_f = error.response) === null || _f === void 0 ? void 0 : _f.data,
                });
                const isTimeoutError = error.message.includes('timeout');
                const isConnectionError = error.message.includes('connect') || error.message.includes('network');
                const isConfigError = !modelInfo || !modelInfo.apiKey;
                if (isConfigError) {
                    this.logger.warn('⚠️ Usando resposta simulada (sem API key)', {
                        agentId: agent.id,
                        agentName: agent.name,
                        originalError: error.message,
                        simulatedResponse: true,
                    });
                    let responseText = `🤖 Olá! Sou o ${agent.name}. ${agent.instructions || 'Como posso ajudar você hoje?'}`;
                    if (agent.instructions && agent.instructions.includes('piada')) {
                        responseText =
                            '😄 Aqui vai uma piada sobre WhatsApp: Por que o WhatsApp foi ao médico? Porque estava com problemas de "conexão"! 📱💬';
                    }
                    else if (agent.instructions &&
                        agent.instructions.includes('vendedor')) {
                        responseText =
                            '👋 Olá! Sou o vendedor da agência de marketing. Como posso ajudar você hoje? Temos soluções incríveis para impulsionar seu negócio! 🚀';
                    }
                    return {
                        session_id: sessionId,
                        sender: {
                            entity: 'AGENT',
                            identifier: agent.id,
                            app: 'AGENT',
                        },
                        destination: {
                            entity: 'CONTACT',
                            identifier: contactId,
                            app: 'WHATSAPP_API',
                        },
                        content: {
                            type: 'text',
                            payload: {
                                text: responseText,
                            },
                        },
                        metadata: {
                            simulated: true,
                            errorMessage: error.message,
                            agentId: agent.id,
                            agentName: agent.name,
                            timestamp: new Date().toISOString(),
                        },
                        timestamp: new Date().toISOString(),
                        agent: {
                            id: agent.id,
                            slug: agent.slug,
                            name: agent.name,
                        },
                    };
                }
                if (isTimeoutError || isConnectionError) {
                    this.logger.error('❌ Erro de timeout/conectividade - não enviando resposta', {
                        agentId: agent.id,
                        agentName: agent.name,
                        error: error.message,
                        isTimeout: isTimeoutError,
                        isConnection: isConnectionError,
                    });
                    return null;
                }
                this.logger.error('❌ Erro não tratado - não enviando resposta', {
                    agentId: agent.id,
                    agentName: agent.name,
                    error: error.message,
                });
                return null;
            }
        });
    }
    healthCheck() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const response = yield this.axiosInstance.get('/');
                return response.status === 200;
            }
            catch (error) {
                this.logger.warn('⚠️ Agno não está disponível', { error: error.message });
                return false;
            }
        });
    }
    getAgentInfo(agentSlug) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const response = yield this.axiosInstance.get(`/api/v1/agents/${agentSlug}`);
                return response.data;
            }
            catch (error) {
                this.logger.error('❌ Erro ao obter informações do agente', {
                    agentSlug,
                    error: error.message,
                });
                return null;
            }
        });
    }
};
exports.AgnoAgentService = AgnoAgentService;
exports.AgnoAgentService = AgnoAgentService = AgnoAgentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService,
        crypto_1.CryptoService])
], AgnoAgentService);
//# sourceMappingURL=agno-agent.service.js.map