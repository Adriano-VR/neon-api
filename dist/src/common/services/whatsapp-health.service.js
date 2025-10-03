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
var WhatsAppHealthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppHealthService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../../prisma/prisma.service");
let WhatsAppHealthService = WhatsAppHealthService_1 = class WhatsAppHealthService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(WhatsAppHealthService_1.name);
        this.sessionHealthMap = new Map();
    }
    checkSessionHealth() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('🏥 Iniciando verificação de saúde das sessões WhatsApp');
                const sessions = [];
                this.logger.log('⚠️ Modelo WhatsAppSession removido - usando array vazio');
                const healthReport = yield this.generateHealthReport(sessions);
                yield this.analyzeHealthReport(healthReport);
                this.logger.log('✅ Verificação de saúde concluída', {
                    totalSessions: sessions.length,
                    healthySessions: healthReport.filter((h) => h.healthScore >= 80).length,
                    warningSessions: healthReport.filter((h) => h.healthScore >= 50 && h.healthScore < 80).length,
                    criticalSessions: healthReport.filter((h) => h.healthScore < 50).length,
                });
            }
            catch (error) {
                this.logger.error('❌ Erro ao verificar saúde das sessões', {
                    error: error.message,
                });
            }
        });
    }
    generateHealthReport(sessions) {
        return __awaiter(this, void 0, void 0, function* () {
            const healthReport = [];
            for (const session of sessions) {
                const health = yield this.calculateSessionHealth(session);
                healthReport.push(health);
                this.sessionHealthMap.set(session.sessionId, health);
            }
            return healthReport;
        });
    }
    calculateSessionHealth(session) {
        return __awaiter(this, void 0, void 0, function* () {
            const now = new Date();
            const lastActivity = session.updatedAt;
            const timeSinceLastActivity = now.getTime() - lastActivity.getTime();
            const hoursSinceLastActivity = timeSinceLastActivity / (1000 * 60 * 60);
            let healthScore = 100;
            if (hoursSinceLastActivity > 24) {
                healthScore -= 30;
            }
            else if (hoursSinceLastActivity > 12) {
                healthScore -= 20;
            }
            else if (hoursSinceLastActivity > 6) {
                healthScore -= 10;
            }
            if (session.status === 'DISCONNECTED') {
                healthScore -= 50;
            }
            else if (session.status === 'CONNECTING') {
                healthScore -= 20;
            }
            else if (session.status === 'QR_READY') {
                healthScore -= 10;
            }
            if (!session.isActive) {
                healthScore -= 40;
            }
            healthScore = Math.max(0, healthScore);
            return {
                sessionId: session.sessionId,
                status: session.status,
                isActive: session.isActive,
                lastActivity,
                healthScore: Math.round(healthScore),
                errorCount: 0,
            };
        });
    }
    analyzeHealthReport(healthReport) {
        return __awaiter(this, void 0, void 0, function* () {
            const criticalSessions = healthReport.filter((h) => h.healthScore < 50);
            const warningSessions = healthReport.filter((h) => h.healthScore >= 50 && h.healthScore < 80);
            if (criticalSessions.length > 0) {
                this.logger.error('🚨 Sessões WhatsApp em estado crítico detectadas', {
                    criticalSessions: criticalSessions.map((s) => ({
                        sessionId: s.sessionId,
                        healthScore: s.healthScore,
                        status: s.status,
                    })),
                });
                for (const session of criticalSessions) {
                    yield this.markSessionAsInactive(session.sessionId, 'CRITICAL_HEALTH');
                }
            }
            if (warningSessions.length > 0) {
                this.logger.warn('⚠️ Sessões WhatsApp com saúde comprometida', {
                    warningSessions: warningSessions.map((s) => ({
                        sessionId: s.sessionId,
                        healthScore: s.healthScore,
                        status: s.status,
                    })),
                });
            }
            const healthySessions = healthReport.filter((h) => h.healthScore >= 80);
            if (healthySessions.length > 0) {
                this.logger.log('✅ Sessões WhatsApp saudáveis', {
                    healthyCount: healthySessions.length,
                    averageHealthScore: Math.round(healthySessions.reduce((sum, s) => sum + s.healthScore, 0) /
                        healthySessions.length),
                });
            }
        });
    }
    markSessionAsInactive(sessionId, reason) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`⚠️ Modelo WhatsAppSession removido - simulando marcação como inativa para ${sessionId}`);
                this.logger.warn('🚫 Sessão marcada como inativa devido a problemas de saúde', {
                    sessionId,
                    reason,
                });
            }
            catch (error) {
                this.logger.error('❌ Erro ao marcar sessão como inativa', {
                    sessionId,
                    error: error.message,
                });
            }
        });
    }
    updateSessionErrorCount(sessionId, errorCount, lastError) {
        const health = this.sessionHealthMap.get(sessionId);
        if (health) {
            health.errorCount = errorCount;
            health.lastError = lastError;
            health.healthScore = Math.max(0, health.healthScore - errorCount * 5);
            this.sessionHealthMap.set(sessionId, health);
        }
    }
    getSessionHealth(sessionId) {
        return this.sessionHealthMap.get(sessionId);
    }
    getOverallHealthReport() {
        const sessions = Array.from(this.sessionHealthMap.values());
        if (sessions.length === 0) {
            return {
                totalSessions: 0,
                averageHealthScore: 0,
                healthySessions: 0,
                warningSessions: 0,
                criticalSessions: 0,
                overallStatus: 'UNKNOWN',
            };
        }
        const averageHealthScore = Math.round(sessions.reduce((sum, s) => sum + s.healthScore, 0) / sessions.length);
        const healthySessions = sessions.filter((s) => s.healthScore >= 80).length;
        const warningSessions = sessions.filter((s) => s.healthScore >= 50 && s.healthScore < 80).length;
        const criticalSessions = sessions.filter((s) => s.healthScore < 50).length;
        let overallStatus = 'HEALTHY';
        if (criticalSessions > 0) {
            overallStatus = 'CRITICAL';
        }
        else if (warningSessions > 0) {
            overallStatus = 'WARNING';
        }
        return {
            totalSessions: sessions.length,
            averageHealthScore,
            healthySessions,
            warningSessions,
            criticalSessions,
            overallStatus,
            lastUpdated: new Date().toISOString(),
        };
    }
    cleanupOldHealthData() {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const sessionsToRemove = [];
        for (const [sessionId, health] of this.sessionHealthMap.entries()) {
            if (health.lastActivity && health.lastActivity < oneHourAgo) {
                sessionsToRemove.push(sessionId);
            }
        }
        sessionsToRemove.forEach((sessionId) => {
            this.sessionHealthMap.delete(sessionId);
        });
        if (sessionsToRemove.length > 0) {
            this.logger.log('🧹 Dados de saúde antigos removidos', {
                removedSessions: sessionsToRemove.length,
            });
        }
    }
};
exports.WhatsAppHealthService = WhatsAppHealthService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WhatsAppHealthService.prototype, "checkSessionHealth", null);
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsAppHealthService.prototype, "cleanupOldHealthData", null);
exports.WhatsAppHealthService = WhatsAppHealthService = WhatsAppHealthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WhatsAppHealthService);
//# sourceMappingURL=whatsapp-health.service.js.map