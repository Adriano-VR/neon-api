import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';

interface SessionHealth {
  sessionId: string;
  status: string;
  isActive: boolean;
  lastError?: string;
  errorCount: number;
  lastActivity?: Date;
  healthScore: number; // 0-100
}

@Injectable()
export class WhatsAppHealthService {
  private readonly logger = new Logger(WhatsAppHealthService.name);
  private sessionHealthMap: Map<string, SessionHealth> = new Map();

  constructor(private prisma: PrismaService) {}

  /**
   * Verifica a saúde das sessões WhatsApp a cada 5 minutos
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async checkSessionHealth() {
    try {
      this.logger.log('🏥 Iniciando verificação de saúde das sessões WhatsApp');

      // Modelo WhatsAppSession removido - retornar array vazio
      const sessions: any[] = [];
      this.logger.log('⚠️ Modelo WhatsAppSession removido - usando array vazio');

      const healthReport = await this.generateHealthReport(sessions);
      await this.analyzeHealthReport(healthReport);

      this.logger.log('✅ Verificação de saúde concluída', {
        totalSessions: sessions.length,
        healthySessions: healthReport.filter((h) => h.healthScore >= 80).length,
        warningSessions: healthReport.filter(
          (h) => h.healthScore >= 50 && h.healthScore < 80,
        ).length,
        criticalSessions: healthReport.filter((h) => h.healthScore < 50).length,
      });
    } catch (error) {
      this.logger.error('❌ Erro ao verificar saúde das sessões', {
        error: error.message,
      });
    }
  }

  /**
   * Gera relatório de saúde das sessões
   */
  private async generateHealthReport(
    sessions: any[],
  ): Promise<SessionHealth[]> {
    const healthReport: SessionHealth[] = [];

    for (const session of sessions) {
      const health = await this.calculateSessionHealth(session);
      healthReport.push(health);
      this.sessionHealthMap.set(session.sessionId, health);
    }

    return healthReport;
  }

  /**
   * Calcula a saúde de uma sessão específica
   */
  private async calculateSessionHealth(session: any): Promise<SessionHealth> {
    const now = new Date();
    const lastActivity = session.updatedAt;
    const timeSinceLastActivity = now.getTime() - lastActivity.getTime();
    const hoursSinceLastActivity = timeSinceLastActivity / (1000 * 60 * 60);

    // Fatores que afetam a saúde da sessão
    let healthScore = 100;

    // Penalizar por inatividade
    if (hoursSinceLastActivity > 24) {
      healthScore -= 30;
    } else if (hoursSinceLastActivity > 12) {
      healthScore -= 20;
    } else if (hoursSinceLastActivity > 6) {
      healthScore -= 10;
    }

    // Penalizar por status problemático
    if (session.status === 'DISCONNECTED') {
      healthScore -= 50;
    } else if (session.status === 'CONNECTING') {
      healthScore -= 20;
    } else if (session.status === 'QR_READY') {
      healthScore -= 10;
    }

    // Penalizar se não está ativa
    if (!session.isActive) {
      healthScore -= 40;
    }

    // Garantir que o score não seja negativo
    healthScore = Math.max(0, healthScore);

    return {
      sessionId: session.sessionId,
      status: session.status,
      isActive: session.isActive,
      lastActivity,
      healthScore: Math.round(healthScore),
      errorCount: 0, // Será atualizado pelo WhatsAppService
    };
  }

  /**
   * Analisa o relatório de saúde e toma ações corretivas
   */
  private async analyzeHealthReport(healthReport: SessionHealth[]) {
    const criticalSessions = healthReport.filter((h) => h.healthScore < 50);
    const warningSessions = healthReport.filter(
      (h) => h.healthScore >= 50 && h.healthScore < 80,
    );

    // Log de sessões críticas
    if (criticalSessions.length > 0) {
      this.logger.error('🚨 Sessões WhatsApp em estado crítico detectadas', {
        criticalSessions: criticalSessions.map((s) => ({
          sessionId: s.sessionId,
          healthScore: s.healthScore,
          status: s.status,
        })),
      });

      // Marcar sessões críticas como inativas
      for (const session of criticalSessions) {
        await this.markSessionAsInactive(session.sessionId, 'CRITICAL_HEALTH');
      }
    }

    // Log de sessões com aviso
    if (warningSessions.length > 0) {
      this.logger.warn('⚠️ Sessões WhatsApp com saúde comprometida', {
        warningSessions: warningSessions.map((s) => ({
          sessionId: s.sessionId,
          healthScore: s.healthScore,
          status: s.status,
        })),
      });
    }

    // Log de sessões saudáveis
    const healthySessions = healthReport.filter((h) => h.healthScore >= 80);
    if (healthySessions.length > 0) {
      this.logger.log('✅ Sessões WhatsApp saudáveis', {
        healthyCount: healthySessions.length,
        averageHealthScore: Math.round(
          healthySessions.reduce((sum, s) => sum + s.healthScore, 0) /
            healthySessions.length,
        ),
      });
    }
  }

  /**
   * Marca uma sessão como inativa
   */
  private async markSessionAsInactive(sessionId: string, reason: string) {
    try {
      // Modelo WhatsAppSession removido - não atualizar banco
      this.logger.log(`⚠️ Modelo WhatsAppSession removido - simulando marcação como inativa para ${sessionId}`);

      this.logger.warn(
        '🚫 Sessão marcada como inativa devido a problemas de saúde',
        {
          sessionId,
          reason,
        },
      );
    } catch (error) {
      this.logger.error('❌ Erro ao marcar sessão como inativa', {
        sessionId,
        error: error.message,
      });
    }
  }

  /**
   * Atualiza contador de erros de uma sessão
   */
  updateSessionErrorCount(
    sessionId: string,
    errorCount: number,
    lastError?: string,
  ) {
    const health = this.sessionHealthMap.get(sessionId);
    if (health) {
      health.errorCount = errorCount;
      health.lastError = lastError;
      health.healthScore = Math.max(0, health.healthScore - errorCount * 5);
      this.sessionHealthMap.set(sessionId, health);
    }
  }

  /**
   * Obtém relatório de saúde de uma sessão específica
   */
  getSessionHealth(sessionId: string): SessionHealth | undefined {
    return this.sessionHealthMap.get(sessionId);
  }

  /**
   * Obtém relatório geral de saúde
   */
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

    const averageHealthScore = Math.round(
      sessions.reduce((sum, s) => sum + s.healthScore, 0) / sessions.length,
    );

    const healthySessions = sessions.filter((s) => s.healthScore >= 80).length;
    const warningSessions = sessions.filter(
      (s) => s.healthScore >= 50 && s.healthScore < 80,
    ).length;
    const criticalSessions = sessions.filter((s) => s.healthScore < 50).length;

    let overallStatus = 'HEALTHY';
    if (criticalSessions > 0) {
      overallStatus = 'CRITICAL';
    } else if (warningSessions > 0) {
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

  /**
   * Limpa dados antigos de saúde
   */
  @Cron(CronExpression.EVERY_HOUR)
  cleanupOldHealthData() {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const sessionsToRemove: string[] = [];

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
}
