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
var HealthController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const whatsapp_health_service_1 = require("../services/whatsapp-health.service");
const prisma_service_1 = require("../../prisma/prisma.service");
let HealthController = HealthController_1 = class HealthController {
    constructor(whatsAppHealthService, prisma) {
        this.whatsAppHealthService = whatsAppHealthService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(HealthController_1.name);
    }
    getWhatsAppHealth() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('🏥 Requisição de saúde WhatsApp recebida');
                const healthReport = this.whatsAppHealthService.getOverallHealthReport();
                return {
                    success: true,
                    data: healthReport,
                    timestamp: new Date().toISOString(),
                };
            }
            catch (error) {
                this.logger.error('❌ Erro ao obter relatório de saúde WhatsApp', {
                    error: error.message,
                });
                return {
                    success: false,
                    error: 'Erro ao obter relatório de saúde',
                    timestamp: new Date().toISOString(),
                };
            }
        });
    }
    getWhatsAppSessionsHealth() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('📊 Requisição de saúde das sessões WhatsApp recebida');
                const healthReport = this.whatsAppHealthService.getOverallHealthReport();
                return {
                    success: true,
                    data: {
                        overall: healthReport,
                        sessions: [],
                    },
                    timestamp: new Date().toISOString(),
                };
            }
            catch (error) {
                this.logger.error('❌ Erro ao obter saúde das sessões WhatsApp', {
                    error: error.message,
                });
                return {
                    success: false,
                    error: 'Erro ao obter saúde das sessões',
                    timestamp: new Date().toISOString(),
                };
            }
        });
    }
    getGeneralHealth() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('🏥 Requisição de saúde geral recebida');
                const whatsAppHealth = this.whatsAppHealthService.getOverallHealthReport();
                return {
                    success: true,
                    data: {
                        status: 'healthy',
                        services: {
                            whatsapp: {
                                status: whatsAppHealth.overallStatus.toLowerCase(),
                                sessions: {
                                    total: whatsAppHealth.totalSessions,
                                    healthy: whatsAppHealth.healthySessions,
                                    warning: whatsAppHealth.warningSessions,
                                    critical: whatsAppHealth.criticalSessions,
                                },
                                averageHealthScore: whatsAppHealth.averageHealthScore,
                            },
                        },
                        timestamp: new Date().toISOString(),
                    },
                };
            }
            catch (error) {
                this.logger.error('❌ Erro ao obter saúde geral', {
                    error: error.message,
                });
                return {
                    success: false,
                    status: 'unhealthy',
                    error: 'Erro ao obter saúde geral',
                    timestamp: new Date().toISOString(),
                };
            }
        });
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, common_1.Get)('whatsapp'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getWhatsAppHealth", null);
__decorate([
    (0, common_1.Get)('whatsapp/sessions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getWhatsAppSessionsHealth", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getGeneralHealth", null);
exports.HealthController = HealthController = HealthController_1 = __decorate([
    (0, common_1.Controller)('health'),
    __metadata("design:paramtypes", [whatsapp_health_service_1.WhatsAppHealthService,
        prisma_service_1.PrismaService])
], HealthController);
//# sourceMappingURL=health.controller.js.map