import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
// import { WhatsappService } from './api/credential/whatsapp/whatsapp.service';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    // private readonly whatsappService: WhatsappService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Endpoint raiz da API' })
  @ApiResponse({
    status: 200,
    description: 'API funcionando corretamente',
    schema: {
      example: {
        message: 'Supersquad API está funcionando!',
        timestamp: '2024-01-01T00:00:00.000Z',
        version: '1.0.0',
      },
    },
  })
  getHello(): object {
    return this.appService.getHello();
  }

  @Get('health')
  @ApiOperation({ summary: 'Verificar saúde da API' })
  @ApiResponse({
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
  })
  getHealth(): object {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
    };
  }

  @Get('whatsapp/health')
  @ApiOperation({ summary: 'Verificar saúde das sessões WhatsApp' })
  @ApiResponse({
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
  })
  getWhatsAppHealth(): object {
    // return this.whatsappService.getSessionHealth();
    return {
      message: 'WhatsApp service is deprecated',
      status: 'deprecated',
    };
  }

  @Get('whatsapp/health/:sessionId')
  @ApiOperation({
    summary: 'Verificar saúde de uma sessão WhatsApp específica',
  })
  @ApiResponse({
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
  })
  getWhatsAppSessionHealth(@Param('sessionId') sessionId: string): object {
    // return this.whatsappService.getSessionHealth(sessionId);
    return {
      message: 'WhatsApp service is deprecated',
      status: 'deprecated',
      sessionId,
    };
  }
}
