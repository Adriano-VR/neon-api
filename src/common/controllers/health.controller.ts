import { Controller, Get, Logger, Query } from '@nestjs/common';
import { WhatsAppHealthService } from '../services/whatsapp-health.service';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private readonly whatsAppHealthService: WhatsAppHealthService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('whatsapp')
  async getWhatsAppHealth() {
    try {
      this.logger.log('🏥 Requisição de saúde WhatsApp recebida');

      const healthReport = this.whatsAppHealthService.getOverallHealthReport();

      return {
        success: true,
        data: healthReport,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('❌ Erro ao obter relatório de saúde WhatsApp', {
        error: error.message,
      });

      return {
        success: false,
        error: 'Erro ao obter relatório de saúde',
        timestamp: new Date().toISOString(),
      };
    }
  }

  @Get('whatsapp/sessions')
  async getWhatsAppSessionsHealth() {
    try {
      this.logger.log('📊 Requisição de saúde das sessões WhatsApp recebida');

      // Aqui você pode implementar lógica para obter saúde individual das sessões
      // Por enquanto, retornamos apenas o relatório geral
      const healthReport = this.whatsAppHealthService.getOverallHealthReport();

      return {
        success: true,
        data: {
          overall: healthReport,
          sessions: [], // Implementar quando necessário
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('❌ Erro ao obter saúde das sessões WhatsApp', {
        error: error.message,
      });

      return {
        success: false,
        error: 'Erro ao obter saúde das sessões',
        timestamp: new Date().toISOString(),
      };
    }
  }

  @Get()
  async getGeneralHealth() {
    try {
      this.logger.log('🏥 Requisição de saúde geral recebida');

      const whatsAppHealth =
        this.whatsAppHealthService.getOverallHealthReport();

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
    } catch (error) {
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
  }
}
