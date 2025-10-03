import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Logger,
  Body,
} from '@nestjs/common';
import {
  WahaQrService,
  QRCodeResponse,
  QRCodeNeededResponse,
  StartSessionResponse,
} from './waha-qr.service';

/**
 * 🎯 Controller para geração de QR Code no WAHA
 *
 * Este controller expõe endpoints para gerar e gerenciar QR Codes
 * para conectar sessões do WhatsApp através do WAHA.
 */
@Controller('api/apps/waha/qr')
export class WahaQrController {
  private readonly logger = new Logger(WahaQrController.name);

  constructor(private readonly wahaQrService: WahaQrService) {}

  /**
   * 🚀 Iniciar uma sessão do WhatsApp
   *
   * @param sessionId - ID da sessão
   * @param config - Configurações da sessão
   * @returns Dados da sessão iniciada
   */
  @Post(':sessionId/start')
  async startSession(
    @Param('sessionId') sessionId: string,
    @Body() config?: any,
  ): Promise<StartSessionResponse> {
    this.logger.log(`🚀 Endpoint: Iniciando sessão ${sessionId}`);

    const result = await this.wahaQrService.startSession(sessionId, config);

    this.logger.log(
      `📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`,
    );

    return result;
  }

  /**
   * 🎯 Iniciar sessão e gerar QR Code em uma única operação
   *
   * @param sessionId - ID da sessão
   * @param config - Configurações da sessão
   * @returns QR Code da sessão iniciada
   */
  @Post(':sessionId/start-and-qr')
  async startSessionAndGenerateQR(
    @Param('sessionId') sessionId: string,
    @Body() config?: any,
  ): Promise<QRCodeResponse> {
    this.logger.log(
      `🎯 Endpoint: Iniciando sessão e gerando QR Code para ${sessionId}`,
    );

    const result = await this.wahaQrService.startSessionAndGenerateQR(
      sessionId,
      config,
    );

    this.logger.log(
      `📊 Resultado: ${result.success ? 'QR Gerado' : 'Erro'} - ${result.message}`,
    );

    return result;
  }

  /**
   * 📱 Gerar QR Code para uma sessão
   *
   * @param sessionId - ID da sessão
   * @returns QR Code da sessão
   */
  @Get(':sessionId')
  async generateQRCode(
    @Param('sessionId') sessionId: string,
  ): Promise<QRCodeResponse> {
    this.logger.log(`📱 Endpoint: Gerando QR Code para sessão ${sessionId}`);

    const result = await this.wahaQrService.generateQRCode(sessionId);

    this.logger.log(
      `📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`,
    );

    return result;
  }

  /**
   * 🔍 Verificar se uma sessão precisa de QR Code
   *
   * @param sessionId - ID da sessão
   * @returns Status indicando se precisa de QR Code
   */
  @Get(':sessionId/check')
  async checkQRCodeNeeded(
    @Param('sessionId') sessionId: string,
  ): Promise<QRCodeNeededResponse> {
    this.logger.log(
      `🔍 Endpoint: Verificando se sessão ${sessionId} precisa de QR Code`,
    );

    const result = await this.wahaQrService.needsQRCode(sessionId);

    this.logger.log(
      `📊 Resultado: ${result.needsQR ? 'Precisa QR' : 'Não precisa QR'} - Status: ${result.status}`,
    );

    return result;
  }

  /**
   * 🎯 Gerar QR Code apenas se necessário
   *
   * @param sessionId - ID da sessão
   * @returns QR Code se necessário, ou status da sessão
   */
  @Post(':sessionId/generate-if-needed')
  async generateQRCodeIfNeeded(
    @Param('sessionId') sessionId: string,
  ): Promise<QRCodeResponse> {
    this.logger.log(
      `🎯 Endpoint: Gerando QR Code condicional para sessão ${sessionId}`,
    );

    const result = await this.wahaQrService.generateQRCodeIfNeeded(sessionId);

    this.logger.log(
      `📊 Resultado: ${result.success ? 'QR Gerado' : 'Não necessário'} - ${result.message}`,
    );

    return result;
  }

  /**
   * ⏳ Aguardar QR Code ficar disponível
   *
   * @param sessionId - ID da sessão
   * @param maxAttempts - Máximo de tentativas (query param)
   * @param delayMs - Delay entre tentativas em ms (query param)
   * @returns QR Code quando disponível
   */
  @Post(':sessionId/wait')
  async waitForQRCode(
    @Param('sessionId') sessionId: string,
    @Query('maxAttempts') maxAttempts?: string,
    @Query('delayMs') delayMs?: string,
  ): Promise<QRCodeResponse> {
    const maxAttemptsNum = maxAttempts ? parseInt(maxAttempts, 10) : 10;
    const delayMsNum = delayMs ? parseInt(delayMs, 10) : 2000;

    this.logger.log(
      `⏳ Endpoint: Aguardando QR Code para sessão ${sessionId} (max: ${maxAttemptsNum}, delay: ${delayMsNum}ms)`,
    );

    const result = await this.wahaQrService.waitForQRCode(
      sessionId,
      maxAttemptsNum,
      delayMsNum,
    );

    this.logger.log(
      `📊 Resultado: ${result.success ? 'QR Obtido' : 'Timeout'} - ${result.message}`,
    );

    return result;
  }

  /**
   * 🛑 Parar uma sessão
   *
   * @param sessionId - ID da sessão
   * @returns Status da parada
   */
  @Post(':sessionId/stop')
  async stopSession(
    @Param('sessionId') sessionId: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.log(`🛑 Endpoint: Parando sessão ${sessionId}`);

    const result = await this.wahaQrService.stopSession(sessionId);

    this.logger.log(
      `📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`,
    );

    return result;
  }

  /**
   * 🧹 Limpar QR Code de uma sessão
   *
   * @param sessionId - ID da sessão
   * @returns Status da limpeza
   */
  @Post(':sessionId/clear')
  async clearQRCode(
    @Param('sessionId') sessionId: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.log(`🧹 Endpoint: Limpando QR Code da sessão ${sessionId}`);

    const result = await this.wahaQrService.clearQRCode(sessionId);

    this.logger.log(
      `📊 Resultado: ${result.success ? 'Sucesso' : 'Erro'} - ${result.message}`,
    );

    return result;
  }

  /**
   * 📊 Status de saúde do serviço QR Code
   *
   * @returns Status do serviço
   */
  @Get('health')
  async healthCheck(): Promise<{
    status: string;
    service: string;
    timestamp: string;
  }> {
    this.logger.log(`🏥 Endpoint: Health check do WahaQrService`);

    return {
      status: 'healthy',
      service: 'WahaQrService',
      timestamp: new Date().toISOString(),
    };
  }
}
