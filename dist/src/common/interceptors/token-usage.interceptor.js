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
var TokenUsageInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenUsageInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const token_usage_service_1 = require("../../services/token-usage.service");
let TokenUsageInterceptor = TokenUsageInterceptor_1 = class TokenUsageInterceptor {
    constructor(tokenUsageService) {
        this.tokenUsageService = tokenUsageService;
        this.logger = new common_1.Logger(TokenUsageInterceptor_1.name);
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const startTime = Date.now();
        if (!this.shouldTrackTokens(request)) {
            return next.handle();
        }
        const user = request.user;
        if (!(user === null || user === void 0 ? void 0 : user.id)) {
            return next.handle();
        }
        const { message, agentId, threadId, workspaceId = user.workspaceId, } = request.body || {};
        if (!workspaceId || !agentId) {
            return next.handle();
        }
        this.logger.log(`📊 Iniciando rastreamento de tokens`, {
            userId: user.id,
            workspaceId,
            agentId,
            threadId,
        });
        return next.handle().pipe((0, operators_1.tap)((response) => __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.recordTokenUsage({
                    request,
                    response,
                    user,
                    workspaceId,
                    agentId,
                    threadId,
                    message,
                    duration: Date.now() - startTime,
                });
            }
            catch (error) {
                this.logger.error('❌ Erro ao registrar uso de tokens:', error);
            }
        })), (0, operators_1.catchError)((error) => __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.recordTokenUsage({
                    request,
                    response: null,
                    user,
                    workspaceId,
                    agentId,
                    threadId,
                    message,
                    duration: Date.now() - startTime,
                    hasError: true,
                });
            }
            catch (recordError) {
                this.logger.error('❌ Erro ao registrar tokens após erro:', recordError);
            }
            throw error;
        })));
    }
    shouldTrackTokens(request) {
        const path = request.url;
        const method = request.method;
        if (method !== 'POST') {
            return false;
        }
        const chatEndpoints = [
            '/chat/stream',
            '/api/chat/stream',
            '/chat/message',
            '/api/chat/message',
        ];
        return chatEndpoints.some((endpoint) => path.includes(endpoint));
    }
    recordTokenUsage(_a) {
        return __awaiter(this, arguments, void 0, function* ({ request, response, user, workspaceId, agentId, threadId, message, duration, hasError = false, }) {
            var _b, _c, _d, _e;
            try {
                const agent = yield this.getAgentModel(agentId);
                const model = ((_b = agent === null || agent === void 0 ? void 0 : agent.currentModel) === null || _b === void 0 ? void 0 : _b.slug) || 'unknown';
                const provider = ((_d = (_c = agent === null || agent === void 0 ? void 0 : agent.currentModel) === null || _c === void 0 ? void 0 : _c.app) === null || _d === void 0 ? void 0 : _d.slug) || 'unknown';
                const inputTokens = this.tokenUsageService.calculateTokens(message, model);
                let outputTokens = 0;
                let dialogId;
                if (!hasError && response) {
                    const agentResponse = this.extractAgentResponse(response);
                    if (agentResponse) {
                        outputTokens = this.tokenUsageService.calculateTokens(agentResponse, model);
                    }
                    dialogId = (response === null || response === void 0 ? void 0 : response.dialogId) || ((_e = response === null || response === void 0 ? void 0 : response.data) === null || _e === void 0 ? void 0 : _e.dialogId);
                }
                yield this.tokenUsageService.recordTokenUsage({
                    workspaceId,
                    userId: user.id,
                    agentId,
                    threadId,
                    dialogId,
                    inputTokens,
                    outputTokens,
                    model,
                    provider,
                    metadata: {
                        duration,
                        hasError,
                        endpoint: request.url,
                        userAgent: request.headers['user-agent'],
                        timestamp: new Date().toISOString(),
                    },
                });
                this.logger.log(`✅ Token usage registrado com sucesso`, {
                    userId: user.id,
                    workspaceId,
                    agentId,
                    threadId,
                    inputTokens,
                    outputTokens,
                    totalTokens: inputTokens + outputTokens,
                    model,
                    duration,
                });
            }
            catch (error) {
                this.logger.error('❌ Erro ao registrar token usage:', error);
            }
        });
    }
    getAgentModel(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { PrismaClient } = require('@prisma/client');
                const prisma = new PrismaClient();
                const agent = yield prisma.agent.findUnique({
                    where: { id: agentId },
                    include: {
                        currentModel: {
                            include: {
                                app: true,
                            },
                        },
                    },
                });
                yield prisma.$disconnect();
                return agent;
            }
            catch (error) {
                this.logger.error('❌ Erro ao buscar modelo do agente:', error);
                return null;
            }
        });
    }
    extractAgentResponse(response) {
        var _a, _b, _c;
        try {
            if (typeof response === 'string') {
                return response;
            }
            if ((_a = response === null || response === void 0 ? void 0 : response.data) === null || _a === void 0 ? void 0 : _a.content) {
                return response.data.content;
            }
            if ((_c = (_b = response === null || response === void 0 ? void 0 : response.content) === null || _b === void 0 ? void 0 : _b.payload) === null || _c === void 0 ? void 0 : _c.text) {
                return response.content.payload.text;
            }
            if (response === null || response === void 0 ? void 0 : response.message) {
                return response.message;
            }
            if (response === null || response === void 0 ? void 0 : response.text) {
                return response.text;
            }
            return null;
        }
        catch (error) {
            this.logger.error('❌ Erro ao extrair resposta do agente:', error);
            return null;
        }
    }
};
exports.TokenUsageInterceptor = TokenUsageInterceptor;
exports.TokenUsageInterceptor = TokenUsageInterceptor = TokenUsageInterceptor_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [token_usage_service_1.TokenUsageService])
], TokenUsageInterceptor);
//# sourceMappingURL=token-usage.interceptor.js.map