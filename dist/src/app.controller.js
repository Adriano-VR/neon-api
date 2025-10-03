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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const app_service_1 = require("./app.service");
let AppController = class AppController {
    constructor(appService) {
        this.appService = appService;
    }
    getHello() {
        return this.appService.getHello();
    }
    getHealth() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: process.env.NODE_ENV || 'development',
            version: '1.0.0',
        };
    }
    getWhatsAppHealth() {
        return {
            message: 'WhatsApp service is deprecated',
            status: 'deprecated',
        };
    }
    getWhatsAppSessionHealth(sessionId) {
        return {
            message: 'WhatsApp service is deprecated',
            status: 'deprecated',
            sessionId,
        };
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Endpoint raiz da API' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'API funcionando corretamente',
        schema: {
            example: {
                message: 'Supersquad API está funcionando!',
                timestamp: '2024-01-01T00:00:00.000Z',
                version: '1.0.0',
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], AppController.prototype, "getHello", null);
__decorate([
    (0, common_1.Get)('health'),
    (0, swagger_1.ApiOperation)({ summary: 'Verificar saúde da API' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'API saudável',
        schema: {
            example: {
                status: 'ok',
                timestamp: '2024-01-01T00:00:00.000Z',
                uptime: 123456,
                environment: 'production',
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], AppController.prototype, "getHealth", null);
__decorate([
    (0, common_1.Get)('whatsapp/health'),
    (0, swagger_1.ApiOperation)({ summary: 'Verificar saúde das sessões WhatsApp' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Saúde das sessões WhatsApp',
        schema: {
            example: {
                totalSessions: 1,
                totalErrors: 0,
                overallHealth: true,
                sessions: [
                    {
                        sessionId: 'session-123',
                        status: 'CONNECTED',
                        errorCount: 0,
                        isHealthy: true,
                    },
                ],
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], AppController.prototype, "getWhatsAppHealth", null);
__decorate([
    (0, common_1.Get)('whatsapp/health/:sessionId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Verificar saúde de uma sessão WhatsApp específica',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Saúde da sessão WhatsApp',
        schema: {
            example: {
                sessionId: 'session-123',
                status: 'CONNECTED',
                errorCount: 0,
                isHealthy: true,
                recentErrors: [],
            },
        },
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Object)
], AppController.prototype, "getWhatsAppSessionHealth", null);
exports.AppController = AppController = __decorate([
    (0, swagger_1.ApiTags)('App'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [app_service_1.AppService])
], AppController);
//# sourceMappingURL=app.controller.js.map