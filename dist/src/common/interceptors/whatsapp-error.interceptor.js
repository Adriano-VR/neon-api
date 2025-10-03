"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var WhatsAppErrorInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppErrorInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
let WhatsAppErrorInterceptor = WhatsAppErrorInterceptor_1 = class WhatsAppErrorInterceptor {
    constructor() {
        this.logger = new common_1.Logger(WhatsAppErrorInterceptor_1.name);
    }
    intercept(context, next) {
        return next.handle().pipe((0, operators_1.catchError)((error) => {
            const request = context.switchToHttp().getRequest();
            const { method, url } = request;
            const isWhatsAppRequest = this.isWhatsAppRequest(url, method);
            if (isWhatsAppRequest) {
                this.logger.error('🚨 Erro em requisição WhatsApp interceptado', {
                    method,
                    url,
                    error: error.message,
                    stack: error.stack,
                    timestamp: new Date().toISOString(),
                    sessionId: this.extractSessionId(request),
                    credentialId: this.extractCredentialId(request),
                });
                if (error instanceof common_1.HttpException) {
                    this.logger.warn('📱 HttpException já tratada, repassando', {
                        status: error.getStatus(),
                        message: error.message,
                    });
                    return (0, rxjs_1.throwError)(() => error);
                }
                const handledError = this.handleWhatsAppError(error, request);
                return (0, rxjs_1.throwError)(() => new common_1.HttpException(handledError, handledError.statusCode));
            }
            return (0, rxjs_1.throwError)(() => error);
        }));
    }
    isWhatsAppRequest(url, method) {
        const whatsAppPatterns = [
            /\/whatsapp/i,
            /\/credential\/.*\/whatsapp/i,
            /\/session/i,
            /\/webhook/i,
        ];
        return whatsAppPatterns.some((pattern) => pattern.test(url));
    }
    extractSessionId(request) {
        var _a, _b, _c;
        return (((_a = request.params) === null || _a === void 0 ? void 0 : _a.sessionId) ||
            ((_b = request.body) === null || _b === void 0 ? void 0 : _b.sessionId) ||
            ((_c = request.query) === null || _c === void 0 ? void 0 : _c.sessionId));
    }
    extractCredentialId(request) {
        var _a, _b, _c;
        return (((_a = request.params) === null || _a === void 0 ? void 0 : _a.credentialId) ||
            ((_b = request.body) === null || _b === void 0 ? void 0 : _b.credentialId) ||
            ((_c = request.query) === null || _c === void 0 ? void 0 : _c.credentialId));
    }
    handleWhatsAppError(error, request) {
        const sessionId = this.extractSessionId(request);
        const credentialId = this.extractCredentialId(request);
        if (this.isConnectionError(error)) {
            this.logger.warn('🔌 Erro de conexão WhatsApp detectado', {
                sessionId,
                credentialId,
                error: error.message,
            });
            return {
                statusCode: 503,
                message: 'Serviço WhatsApp temporariamente indisponível',
                error: 'CONNECTION_ERROR',
                sessionId,
                timestamp: new Date().toISOString(),
            };
        }
        if (this.isAuthenticationError(error)) {
            this.logger.warn('🔐 Erro de autenticação WhatsApp detectado', {
                sessionId,
                credentialId,
                error: error.message,
            });
            return {
                statusCode: 401,
                message: 'Sessão WhatsApp expirada ou inválida',
                error: 'AUTHENTICATION_ERROR',
                sessionId,
                timestamp: new Date().toISOString(),
            };
        }
        if (this.isSessionError(error)) {
            this.logger.warn('📱 Erro de sessão WhatsApp detectado', {
                sessionId,
                credentialId,
                error: error.message,
            });
            return {
                statusCode: 400,
                message: 'Sessão WhatsApp inválida ou não encontrada',
                error: 'SESSION_ERROR',
                sessionId,
                timestamp: new Date().toISOString(),
            };
        }
        if (this.isCryptographyError(error)) {
            this.logger.error('🔒 Erro de criptografia WhatsApp detectado', {
                sessionId,
                credentialId,
                error: error.message,
            });
            return {
                statusCode: 500,
                message: 'Erro interno de criptografia',
                error: 'CRYPTOGRAPHY_ERROR',
                sessionId,
                timestamp: new Date().toISOString(),
            };
        }
        this.logger.error('❌ Erro genérico WhatsApp detectado', {
            sessionId,
            credentialId,
            error: error.message,
            stack: error.stack,
        });
        return {
            statusCode: 500,
            message: 'Erro interno do servidor WhatsApp',
            error: 'INTERNAL_ERROR',
            sessionId,
            timestamp: new Date().toISOString(),
        };
    }
    isConnectionError(error) {
        const connectionErrors = [
            'connection closed',
            'socket hang up',
            'read ECONNRESET',
            'write ECONNRESET',
            'connect ETIMEDOUT',
            'connect ECONNREFUSED',
            'network error',
            'timeout',
        ];
        return connectionErrors.some((connError) => { var _a; return (_a = error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(connError.toLowerCase()); });
    }
    isAuthenticationError(error) {
        const authErrors = [
            'logged out',
            'unauthorized',
            'forbidden',
            'invalid session',
            'session expired',
            'authentication failed',
        ];
        return authErrors.some((authError) => { var _a; return (_a = error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(authError.toLowerCase()); });
    }
    isSessionError(error) {
        const sessionErrors = [
            'session not found',
            'no matching sessions found',
            'invalid session',
            'session expired',
        ];
        return sessionErrors.some((sessionError) => { var _a; return (_a = error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(sessionError.toLowerCase()); });
    }
    isCryptographyError(error) {
        const cryptoErrors = [
            'bad mac',
            'bad mac error',
            'cryptography error',
            'key error',
            'encryption error',
            'decryption error',
        ];
        return cryptoErrors.some((cryptoError) => { var _a; return (_a = error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(cryptoError.toLowerCase()); });
    }
};
exports.WhatsAppErrorInterceptor = WhatsAppErrorInterceptor;
exports.WhatsAppErrorInterceptor = WhatsAppErrorInterceptor = WhatsAppErrorInterceptor_1 = __decorate([
    (0, common_1.Injectable)()
], WhatsAppErrorInterceptor);
//# sourceMappingURL=whatsapp-error.interceptor.js.map