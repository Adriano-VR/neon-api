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
exports.DocsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
let DocsController = class DocsController {
    redirectToDocs(res) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📚 [DocsController] Redirecionando para documentação...');
            return res.redirect('/api/docs');
        });
    }
    getApiInfo() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📚 [DocsController] Retornando informações da API...');
            return {
                name: 'FreeSpirit API',
                version: '1.0.0',
                description: 'API completa do sistema FreeSpirit para gerenciamento de perfis, sonhos, metas e hábitos',
                endpoints: {
                    auth: '/api/auth',
                    profile: '/api/profile',
                    docs: '/api/docs',
                },
                documentation: '/api/docs',
                features: [
                    'Autenticação JWT',
                    'Gerenciamento de perfis',
                    'Busca inteligente',
                    'Soft delete',
                    'Validações robustas',
                    'Logs coloridos',
                    'Documentação automática',
                ],
                technologies: [
                    'NestJS',
                    'TypeScript',
                    'Prisma',
                    'PostgreSQL',
                    'Swagger/OpenAPI',
                    'JWT',
                ],
            };
        });
    }
    getHealth() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🏥 [DocsController] Verificando saúde da API...');
            return {
                status: 'ok',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                environment: process.env.NODE_ENV || 'development',
                version: '1.0.0',
            };
        });
    }
};
exports.DocsController = DocsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Redirecionar para documentação',
        description: 'Redireciona para a interface do Swagger UI',
    }),
    (0, swagger_1.ApiResponse)({
        status: 302,
        description: 'Redirecionamento para /api/docs',
    }),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "redirectToDocs", null);
__decorate([
    (0, common_1.Get)('info'),
    (0, swagger_1.ApiOperation)({
        summary: 'Informações da API',
        description: 'Retorna informações sobre a API FreeSpirit',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Informações da API',
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string', example: 'FreeSpirit API' },
                version: { type: 'string', example: '1.0.0' },
                description: {
                    type: 'string',
                    example: 'API completa do sistema FreeSpirit',
                },
                endpoints: {
                    type: 'object',
                    properties: {
                        auth: { type: 'string', example: '/api/auth' },
                        profile: { type: 'string', example: '/api/profile' },
                        docs: { type: 'string', example: '/api/docs' },
                    },
                },
                documentation: { type: 'string', example: '/api/docs' },
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getApiInfo", null);
__decorate([
    (0, common_1.Get)('health'),
    (0, swagger_1.ApiOperation)({
        summary: 'Status da API',
        description: 'Verifica se a API está funcionando corretamente',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'API funcionando corretamente',
        schema: {
            type: 'object',
            properties: {
                status: { type: 'string', example: 'ok' },
                timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
                uptime: { type: 'number', example: 123456 },
                environment: { type: 'string', example: 'development' },
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DocsController.prototype, "getHealth", null);
exports.DocsController = DocsController = __decorate([
    (0, swagger_1.ApiTags)('docs'),
    (0, common_1.Controller)('docs')
], DocsController);
//# sourceMappingURL=docs.controller.js.map