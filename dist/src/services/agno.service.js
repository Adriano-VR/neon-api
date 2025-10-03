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
var AgnoService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgnoService = void 0;
const common_1 = require("@nestjs/common");
let AgnoService = AgnoService_1 = class AgnoService {
    constructor() {
        this.logger = new common_1.Logger(AgnoService_1.name);
        this.agnoBaseUrl = process.env.AGNO_BASE_URL || 'http://localhost:8080';
    }
    streamWithAgno(message, agentId, userId, threadId, agentConfig) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🤖 Enviando mensagem para agente ${agentConfig.slug} no Agno...`);
                const agnoPayload = {
                    session_id: threadId,
                    sender: {
                        entity: 'user',
                        identifier: userId,
                        app: 'web-chat',
                    },
                    destination: {
                        entity: 'agent',
                        identifier: agentId,
                        app: 'agent',
                    },
                    content: {
                        type: 'text',
                        payload: {
                            text: message,
                        },
                    },
                    metadata: {
                        agentId: agentConfig.id,
                        agentSlug: agentConfig.slug,
                        userId,
                        threadId,
                        timestamp: new Date().toISOString(),
                    },
                    timestamp: new Date().toISOString(),
                    agent: Object.assign(Object.assign(Object.assign({ id: agentConfig.id, slug: agentConfig.slug, name: agentConfig.name, instructions: agentConfig.instructions, currentModelId: agentConfig.id, workspaceId: agentConfig.id, provider: agentConfig.model.provider === 'zai'
                            ? 'zai'
                            : agentConfig.model.provider, model: agentConfig.model.modelName, api_key: agentConfig.apiKey, base_url: agentConfig.baseUrl || null }, (agentConfig.vectorStoreId && {
                        vectorStoreId: agentConfig.vectorStoreId,
                    })), (agentConfig.credentials && {
                        credentials: agentConfig.credentials,
                    })), { mcpServersJson: agentConfig.mcpServersJson }),
                };
                const agnoResponse = yield fetch(`${this.agnoBaseUrl}/api/v1/webhook/web-chat`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(agnoPayload),
                });
                if (!agnoResponse.ok) {
                    throw new Error(`Erro no Agno: ${agnoResponse.status} ${agnoResponse.statusText}`);
                }
                const agnoResult = yield agnoResponse.json();
                return agnoResult;
            }
            catch (error) {
                this.logger.error(`❌ Erro ao fazer stream com Agno:`, error);
                throw error;
            }
        });
    }
    testConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);
                const response = yield fetch(`${this.agnoBaseUrl}/health`, {
                    method: 'GET',
                    signal: controller.signal,
                });
                clearTimeout(timeoutId);
                return response.ok;
            }
            catch (error) {
                this.logger.warn(`⚠️ Agno não está disponível: ${error.message}`);
                return false;
            }
        });
    }
};
exports.AgnoService = AgnoService;
exports.AgnoService = AgnoService = AgnoService_1 = __decorate([
    (0, common_1.Injectable)()
], AgnoService);
//# sourceMappingURL=agno.service.js.map