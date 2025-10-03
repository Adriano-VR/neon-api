"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GlobalExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let GlobalExceptionFilter = GlobalExceptionFilter_1 = class GlobalExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(GlobalExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception instanceof common_1.HttpException
            ? exception.getStatus()
            : common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Erro interno do servidor';
        let errorDetails = {};
        if (exception instanceof common_1.HttpException) {
            const exceptionResponse = exception.getResponse();
            message =
                typeof exceptionResponse === 'string'
                    ? exceptionResponse
                    : (exceptionResponse === null || exceptionResponse === void 0 ? void 0 : exceptionResponse.message) || exception.message;
            errorDetails = exceptionResponse;
        }
        else if (exception instanceof Error) {
            message = exception.message;
            errorDetails = {
                name: exception.name,
                stack: exception.stack,
            };
        }
        else {
            errorDetails = { unknownError: exception };
        }
        this.logger.error('🚨 Erro não tratado capturado pelo filtro global', {
            timestamp: new Date().toISOString(),
            method: request.method,
            url: request.url,
            status,
            message,
            userAgent: request.get('User-Agent'),
            ip: request.ip,
            errorDetails,
        });
        if (this.isCriticalError(exception)) {
            this.logger.error('🚨 ERRO CRÍTICO DETECTADO - Aplicação pode ser afetada', {
                errorType: exception instanceof Error ? exception.constructor.name : 'Unknown',
                message: exception instanceof Error ? exception.message : String(exception),
                stack: exception instanceof Error ? exception.stack : undefined,
            });
        }
        const errorResponse = Object.assign({ statusCode: status, timestamp: new Date().toISOString(), path: request.url, method: request.method, message: this.sanitizeErrorMessage(message) }, (process.env.NODE_ENV === 'development' && {
            details: errorDetails,
            stack: exception instanceof Error ? exception.stack : undefined,
        }));
        response.status(status).json(errorResponse);
    }
    isCriticalError(exception) {
        if (!(exception instanceof Error)) {
            return false;
        }
        const criticalErrorTypes = [
            'UnhandledPromiseRejection',
            'UncaughtException',
            'RangeError',
            'ReferenceError',
            'SyntaxError',
            'TypeError',
            'URIError',
        ];
        const criticalErrorMessages = [
            'memory',
            'heap',
            'stack overflow',
            'maximum call stack size exceeded',
            'process out of memory',
            'connection closed',
            'socket hang up',
            'read ECONNRESET',
            'write ECONNRESET',
            'connect ETIMEDOUT',
            'connect ECONNREFUSED',
        ];
        if (criticalErrorTypes.includes(exception.constructor.name)) {
            return true;
        }
        const errorMessage = exception.message.toLowerCase();
        return criticalErrorMessages.some((criticalMsg) => errorMessage.includes(criticalMsg.toLowerCase()));
    }
    sanitizeErrorMessage(message) {
        let messageStr;
        if (Array.isArray(message)) {
            messageStr = message.join(', ');
        }
        else if (typeof message === 'object') {
            messageStr = JSON.stringify(message);
        }
        else {
            messageStr = String(message || 'Erro desconhecido');
        }
        const sensitivePatterns = [
            /password\s*[:=]\s*\S+/gi,
            /token\s*[:=]\s*\S+/gi,
            /key\s*[:=]\s*\S+/gi,
            /secret\s*[:=]\s*\S+/gi,
            /api[_-]?key\s*[:=]\s*\S+/gi,
            /database\s*url\s*[:=]\s*\S+/gi,
            /connection\s*string\s*[:=]\s*\S+/gi,
        ];
        let sanitizedMessage = messageStr;
        sensitivePatterns.forEach((pattern) => {
            sanitizedMessage = sanitizedMessage.replace(pattern, '[REDACTED]');
        });
        return sanitizedMessage;
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = GlobalExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map