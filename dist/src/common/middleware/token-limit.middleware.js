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
var TokenLimitMiddleware_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenLimitMiddleware = void 0;
const common_1 = require("@nestjs/common");
const token_usage_service_1 = require("../../services/token-usage.service");
let TokenLimitMiddleware = TokenLimitMiddleware_1 = class TokenLimitMiddleware {
    constructor(tokenUsageService) {
        this.tokenUsageService = tokenUsageService;
        this.logger = new common_1.Logger(TokenLimitMiddleware_1.name);
    }
    use(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                if (!this.shouldCheckLimits(req)) {
                    return next();
                }
                const user = req.user;
                if (!(user === null || user === void 0 ? void 0 : user.id)) {
                    this.logger.warn('🟡 Usuário não autenticado para verificação de limites');
                    return next();
                }
                let workspaceId = user.workspaceId;
                if (!workspaceId) {
                    workspaceId = ((_a = req.body) === null || _a === void 0 ? void 0 : _a.workspaceId) || ((_b = req.params) === null || _b === void 0 ? void 0 : _b.workspaceId);
                }
                if (!workspaceId) {
                    this.logger.warn('🟡 WorkspaceId não encontrado para verificação de limites');
                    return next();
                }
                const estimatedTokens = this.estimateRequestTokens(req);
                this.logger.log(`🔍 Verificando limites de tokens`, {
                    userId: user.id,
                    workspaceId,
                    estimatedTokens,
                    endpoint: req.path,
                });
                const limitCheck = yield this.tokenUsageService.checkUsageLimits(workspaceId, user.id, estimatedTokens);
                if (!limitCheck.allowed) {
                    this.logger.warn(`🚫 Limite de tokens atingido`, {
                        userId: user.id,
                        workspaceId,
                        reason: limitCheck.reason,
                        currentUsage: limitCheck.currentUsage,
                    });
                    throw new common_1.ForbiddenException({
                        message: limitCheck.reason || 'Limite de tokens atingido',
                        error: 'TOKEN_LIMIT_EXCEEDED',
                        details: {
                            currentUsage: limitCheck.currentUsage,
                            limits: limitCheck.limits,
                        },
                    });
                }
                req['tokenLimits'] = limitCheck.limits;
                req['estimatedTokens'] = estimatedTokens;
                this.logger.log(`✅ Verificação de limites passou`, {
                    userId: user.id,
                    workspaceId,
                    estimatedTokens,
                });
                next();
            }
            catch (error) {
                if (error instanceof common_1.ForbiddenException) {
                    throw error;
                }
                this.logger.error('❌ Erro na verificação de limites:', error);
                next();
            }
        });
    }
    shouldCheckLimits(req) {
        const path = req.path;
        const method = req.method;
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
    estimateRequestTokens(req) {
        var _a, _b, _c;
        try {
            const message = ((_a = req.body) === null || _a === void 0 ? void 0 : _a.message) || '';
            const context = ((_b = req.body) === null || _b === void 0 ? void 0 : _b.context) || '';
            const instructions = ((_c = req.body) === null || _c === void 0 ? void 0 : _c.instructions) || '';
            const inputText = `${message} ${context} ${instructions}`;
            const estimatedInputTokens = this.tokenUsageService.calculateTokens(inputText);
            const estimatedOutputTokens = Math.max(Math.ceil(estimatedInputTokens * 0.5), 100);
            const totalEstimated = estimatedInputTokens + estimatedOutputTokens;
            this.logger.debug(`📊 Tokens estimados`, {
                inputTokens: estimatedInputTokens,
                outputTokens: estimatedOutputTokens,
                totalTokens: totalEstimated,
                inputLength: inputText.length,
            });
            return totalEstimated;
        }
        catch (error) {
            this.logger.error('❌ Erro ao estimar tokens:', error);
            return 500;
        }
    }
};
exports.TokenLimitMiddleware = TokenLimitMiddleware;
exports.TokenLimitMiddleware = TokenLimitMiddleware = TokenLimitMiddleware_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [token_usage_service_1.TokenUsageService])
], TokenLimitMiddleware);
//# sourceMappingURL=token-limit.middleware.js.map