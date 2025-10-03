#!/usr/bin/env tsx

/**
 * Monitor de Saúde das Sessões WhatsApp
 * Monitora e reinicia automaticamente sessões problemáticas
 */

import { Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const logger = new Logger('WhatsAppHealthMonitor');

interface SessionHealth {
  sessionId: string;
  status: string;
  lastActivity: Date;
  errorCount: number;
  uptime: number;
  needsRestart: boolean;
}

class WhatsAppHealthMonitor {
  private prisma: PrismaClient;
  private checkInterval = 30000; // 30 segundos
  private maxErrors = 5; // Máximo de erros antes de reiniciar
  private maxInactiveTime = 300000; // 5 minutos sem atividade
  private isRunning = false;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async start() {
    if (this.isRunning) {
      logger.warn('⚠️ Monitor já está em execução');
      return;
    }

    this.isRunning = true;
    logger.log('🔄 Iniciando monitor de saúde das sessões WhatsApp...');

    try {
      while (this.isRunning) {
        await this.checkSessionsHealth();
        await this.sleep(this.checkInterval);
      }
    } catch (error) {
      logger.error('❌ Erro no monitor de saúde:', error.message);
    } finally {
      await this.prisma.$disconnect();
    }
  }

  async stop() {
    this.isRunning = false;
    logger.log('🛑 Parando monitor de saúde...');
  }

  private async checkSessionsHealth() {
    try {
      // Buscar todas as sessões ativas
      const activeSessions = await this.prisma.whatsappSession.findMany({
        where: { isActive: true },
        select: {
          sessionId: true,
          status: true,
          updatedAt: true,
          createdAt: true,
          credentialId: true,
        },
      });

      logger.log(`🔍 Verificando saúde de ${activeSessions.length} sessões ativas`);

      for (const session of activeSessions) {
        const health = await this.analyzeSessionHealth(session);

        if (health.needsRestart) {
          await this.restartSession(health);
        } else {
          logger.log(`✅ Sessão ${health.sessionId} está saudável`);
        }
      }
    } catch (error) {
      logger.error('❌ Erro ao verificar saúde das sessões:', error.message);
    }
  }

  private async analyzeSessionHealth(session: any): Promise<SessionHealth> {
    const now = new Date();
    const lastActivity = session.updatedAt;
    const uptime = now.getTime() - session.createdAt.getTime();
    const inactiveTime = now.getTime() - lastActivity.getTime();

    // Verificar logs de erro recentes
    const recentErrors = await this.getRecentErrors(session.sessionId);
    const errorCount = recentErrors.length;

    // Critérios para reiniciar
    const needsRestart =
      session.status === 'DISCONNECTED' ||
      session.status === 'ERROR' ||
      errorCount >= this.maxErrors ||
      inactiveTime > this.maxInactiveTime ||
      session.status === 'CONNECTING' && inactiveTime > 60000; // 1 minuto tentando conectar

    return {
      sessionId: session.sessionId,
      status: session.status,
      lastActivity,
      errorCount,
      uptime,
      needsRestart,
    };
  }

  private async getRecentErrors(sessionId: string): Promise<any[]> {
    try {
      // Buscar logs de erro recentes (últimos 10 minutos)
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

      // Aqui você pode implementar a busca de logs específicos
      // Por enquanto, vamos simular baseado no status
      return [];
    } catch (error) {
      logger.error(`❌ Erro ao buscar logs para ${sessionId}:`, error.message);
      return [];
    }
  }

  private async restartSession(health: SessionHealth) {
    try {
      logger.log(`🔄 Reiniciando sessão ${health.sessionId} (${health.errorCount} erros, ${Math.round(health.uptime / 1000)}s uptime)`);

      // 1. Marcar sessão como inativa
      await this.prisma.whatsappSession.updateMany({
        where: { sessionId: health.sessionId },
        data: {
          isActive: false,
          status: 'RESTARTING',
          updatedAt: new Date(),
        },
      });

      // 2. Aguardar um pouco antes de reativar
      await this.sleep(5000);

      // 3. Reativar a sessão
      await this.prisma.whatsappSession.updateMany({
        where: { sessionId: health.sessionId },
        data: {
          isActive: true,
          status: 'CONNECTING',
          updatedAt: new Date(),
        },
      });

      logger.log(`✅ Sessão ${health.sessionId} reiniciada com sucesso`);

      // 4. Registrar o reinício
      await this.logRestart(health);

    } catch (error) {
      logger.error(`❌ Erro ao reiniciar sessão ${health.sessionId}:`, error.message);

      // Marcar como erro se falhar
      await this.prisma.whatsappSession.updateMany({
        where: { sessionId: health.sessionId },
        data: {
          status: 'ERROR',
          updatedAt: new Date(),
        },
      });
    }
  }

  private async logRestart(health: SessionHealth) {
    try {
      // Aqui você pode implementar o log do reinício
      logger.log(`📝 Reinício registrado para ${health.sessionId}`, {
        sessionId: health.sessionId,
        reason: this.getRestartReason(health),
        errorCount: health.errorCount,
        uptime: health.uptime,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error(`❌ Erro ao registrar reinício:`, error.message);
    }
  }

  private getRestartReason(health: SessionHealth): string {
    if (health.status === 'DISCONNECTED') return 'Sessão desconectada';
    if (health.status === 'ERROR') return 'Erro na sessão';
    if (health.errorCount >= this.maxErrors) return 'Muitos erros';
    if (health.uptime > this.maxInactiveTime) return 'Inativo por muito tempo';
    return 'Status desconhecido';
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Método para verificar estatísticas
  async getStats() {
    try {
      const totalSessions = await this.prisma.whatsappSession.count();
      const activeSessions = await this.prisma.whatsappSession.count({
        where: { isActive: true },
      });
      const errorSessions = await this.prisma.whatsappSession.count({
        where: { status: 'ERROR' },
      });
      const disconnectedSessions = await this.prisma.whatsappSession.count({
        where: { status: 'DISCONNECTED' },
      });

      return {
        total: totalSessions,
        active: activeSessions,
        errors: errorSessions,
        disconnected: disconnectedSessions,
        healthScore: Math.round(((activeSessions - errorSessions) / totalSessions) * 100),
      };
    } catch (error) {
      logger.error('❌ Erro ao buscar estatísticas:', error.message);
      return null;
    }
  }
}

// Função principal
async function main() {
  const monitor = new WhatsAppHealthMonitor();

  // Capturar sinais para parar graciosamente
  process.on('SIGINT', async () => {
    logger.log('🛑 Recebido SIGINT, parando monitor...');
    await monitor.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    logger.log('🛑 Recebido SIGTERM, parando monitor...');
    await monitor.stop();
    process.exit(0);
  });

  // Mostrar estatísticas a cada 5 minutos
  setInterval(async () => {
    const stats = await monitor.getStats();
    if (stats) {
      logger.log('📊 Estatísticas:', stats);
    }
  }, 5 * 60 * 1000);

  await monitor.start();
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch((error) => {
    logger.error('❌ Erro fatal no monitor:', error);
    process.exit(1);
  });
}

export { WhatsAppHealthMonitor };
