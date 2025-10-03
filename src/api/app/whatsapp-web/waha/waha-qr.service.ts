import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { wahaConfig, wahaHeaders } from '../../../../config/waha.config';

/**
 * 🎯 Serviço para geração de QR Code no WAHA
 *
 * Este serviço permite gerar QR Codes para conectar sessões do WhatsApp
 * através da API do WAHA.
 */
@Injectable()
export class WahaQrService {
  private readonly logger = new Logger(WahaQrService.name);
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: wahaConfig.baseUrl,
      timeout: wahaConfig.timeout,
      headers: wahaHeaders,
    });

    this.logger.log(
      `🚀 WahaQrService inicializado - URL: ${wahaConfig.baseUrl}`,
    );
  }

  /**
   * 🚀 Iniciar uma sessão do WhatsApp
   *
   * @param sessionId - ID da sessão
   * @param config - Configurações da sessão
   * @returns Promise com os dados da sessão iniciada
   */
  async startSession(
    sessionId: string,
    config?: any,
  ): Promise<StartSessionResponse> {
    try {
      this.logger.log(`🚀 Iniciando sessão: ${sessionId}`);

      const startData = {
        sessionId,
        config: config || {
          engine: wahaConfig.engine,
          webhooks: wahaConfig.webhookUrl
            ? [
                {
                  url: wahaConfig.webhookUrl,
                  events: wahaConfig.webhookEvents,
                },
              ]
            : [],
          metadata: {
            description: 'Sessão iniciada via API SuperSquad',
            created_by: 'super-squad-backend',
            created_at: new Date().toISOString(),
          },
        },
      };

      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/start`,
        startData,
      );

      this.logger.log(`✅ Sessão iniciada com sucesso: ${sessionId}`);

      return {
        success: true,
        sessionId,
        session: response.data,
        message: 'Sessão iniciada com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `❌ Erro ao iniciar sessão ${sessionId}:`,
        error.message,
      );

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 404) {
          return {
            success: false,
            sessionId,
            error: 'Sessão não encontrada',
            message: 'A sessão especificada não existe no WAHA',
          };
        }

        if (status === 409) {
          return {
            success: false,
            sessionId,
            error: 'Sessão já iniciada',
            message: 'A sessão já está em execução',
          };
        }

        return {
          success: false,
          sessionId,
          error: data?.message || 'Erro desconhecido',
          message: `Erro ${status}: ${data?.message || error.message}`,
        };
      }

      return {
        success: false,
        sessionId,
        error: error.message,
        message: 'Erro interno ao iniciar sessão',
      };
    }
  }

  /**
   * 🔍 Gerar QR Code para uma sessão específica
   *
   * @param sessionId - ID da sessão (pode ser o ID interno do WAHA ou um ID customizado)
   * @returns Promise com os dados do QR Code
   */
  async generateQRCode(sessionId: string): Promise<QRCodeResponse> {
    try {
      this.logger.log(`📱 Gerando QR Code para sessão: ${sessionId}`);

      const response = await this.axiosInstance.get(
        `/api/${sessionId}/auth/qr`,
        {
          headers: {
            Accept: 'application/json', // Para receber JSON com base64
          },
        },
      );

      this.logger.log(
        `✅ QR Code gerado com sucesso para sessão: ${sessionId}`,
      );

      // O WAHA retorna JSON com base64 quando Accept: application/json
      const dataUrl = `data:${response.data.mimetype};base64,${response.data.data}`;

      return {
        success: true,
        sessionId,
        qrCode: dataUrl,
        qrCodeUrl: undefined,
        expiresAt: undefined,
        message: 'QR Code gerado com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `❌ Erro ao gerar QR Code para sessão ${sessionId}:`,
        error.message,
      );

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 404) {
          return {
            success: false,
            sessionId,
            error: 'Sessão não encontrada',
            message: 'A sessão especificada não existe no WAHA',
          };
        }

        if (status === 400) {
          return {
            success: false,
            sessionId,
            error: 'Sessão já conectada',
            message: 'A sessão já está conectada ao WhatsApp',
          };
        }

        return {
          success: false,
          sessionId,
          error: data?.message || 'Erro desconhecido',
          message: `Erro ${status}: ${data?.message || error.message}`,
        };
      }

      return {
        success: false,
        sessionId,
        error: error.message,
        message: 'Erro interno ao gerar QR Code',
      };
    }
  }

  /**
   * 🎯 Iniciar sessão e gerar QR Code em uma única operação
   *
   * @param sessionId - ID da sessão
   * @param config - Configurações da sessão
   * @returns Promise com QR Code da sessão iniciada
   */
  async startSessionAndGenerateQR(
    sessionId: string,
    config?: any,
  ): Promise<QRCodeResponse> {
    try {
      this.logger.log(`🎯 Iniciando sessão e gerando QR Code: ${sessionId}`);

      // 1. Iniciar a sessão
      const startResult = await this.startSession(sessionId, config);

      if (!startResult.success) {
        return {
          success: false,
          sessionId,
          error: startResult.error,
          message: startResult.message,
        };
      }

      // 2. Aguardar um pouco para a sessão inicializar
      this.logger.log(`⏳ Aguardando inicialização da sessão...`);
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // 3. Gerar QR Code
      return await this.generateQRCode(sessionId);
    } catch (error) {
      this.logger.error(
        `❌ Erro ao iniciar sessão e gerar QR Code para ${sessionId}:`,
        error.message,
      );

      return {
        success: false,
        sessionId,
        error: error.message,
        message: 'Erro interno ao iniciar sessão e gerar QR Code',
      };
    }
  }

  /**
   * 🔄 Verificar se uma sessão precisa de QR Code
   *
   * @param sessionId - ID da sessão
   * @returns Promise indicando se precisa de QR Code
   */
  async needsQRCode(sessionId: string): Promise<QRCodeNeededResponse> {
    try {
      this.logger.log(
        `🔍 Verificando se sessão ${sessionId} precisa de QR Code`,
      );

      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}`,
      );

      const status = response.data.status;
      const needsQR = status === 'STOPPED' || status === 'QR_CODE';

      this.logger.log(
        `📊 Status da sessão ${sessionId}: ${status} (precisa QR: ${needsQR})`,
      );

      return {
        sessionId,
        needsQR,
        status,
        message: needsQR ? 'Sessão precisa de QR Code' : 'Sessão já conectada',
      };
    } catch (error) {
      this.logger.error(
        `❌ Erro ao verificar QR Code para sessão ${sessionId}:`,
        error.message,
      );

      return {
        sessionId,
        needsQR: false,
        status: 'ERROR',
        error: error.message,
        message: 'Erro ao verificar status da sessão',
      };
    }
  }

  /**
   * 🎯 Gerar QR Code apenas se necessário
   *
   * @param sessionId - ID da sessão
   * @returns Promise com QR Code se necessário
   */
  async generateQRCodeIfNeeded(sessionId: string): Promise<QRCodeResponse> {
    try {
      this.logger.log(
        `🎯 Verificando se sessão ${sessionId} precisa de QR Code`,
      );

      const qrNeeded = await this.needsQRCode(sessionId);

      if (!qrNeeded.needsQR) {
        return {
          success: false,
          sessionId,
          error: 'QR Code não necessário',
          message: `Sessão já está ${qrNeeded.status.toLowerCase()}`,
          status: qrNeeded.status,
        };
      }

      return await this.generateQRCode(sessionId);
    } catch (error) {
      this.logger.error(
        `❌ Erro ao gerar QR Code condicional para sessão ${sessionId}:`,
        error.message,
      );

      return {
        success: false,
        sessionId,
        error: error.message,
        message: 'Erro ao verificar necessidade de QR Code',
      };
    }
  }

  /**
   * 🔄 Aguardar QR Code ficar disponível
   *
   * @param sessionId - ID da sessão
   * @param maxAttempts - Máximo de tentativas (padrão: 10)
   * @param delayMs - Delay entre tentativas em ms (padrão: 2000)
   * @returns Promise com QR Code quando disponível
   */
  async waitForQRCode(
    sessionId: string,
    maxAttempts: number = 10,
    delayMs: number = 2000,
  ): Promise<QRCodeResponse> {
    this.logger.log(
      `⏳ Aguardando QR Code para sessão ${sessionId} (max: ${maxAttempts} tentativas)`,
    );

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        this.logger.log(
          `🔄 Tentativa ${attempt}/${maxAttempts} - Verificando QR Code`,
        );

        const qrResponse = await this.generateQRCode(sessionId);

        if (qrResponse.success) {
          this.logger.log(`✅ QR Code obtido na tentativa ${attempt}`);
          return qrResponse;
        }

        if (attempt < maxAttempts) {
          this.logger.log(
            `⏳ Aguardando ${delayMs}ms antes da próxima tentativa...`,
          );
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      } catch (error) {
        this.logger.warn(`⚠️ Erro na tentativa ${attempt}: ${error.message}`);

        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
    }

    this.logger.error(
      `❌ QR Code não disponível após ${maxAttempts} tentativas`,
    );

    return {
      success: false,
      sessionId,
      error: 'Timeout',
      message: `QR Code não ficou disponível após ${maxAttempts} tentativas`,
    };
  }

  /**
   * 🛑 Parar uma sessão
   *
   * @param sessionId - ID da sessão
   * @returns Promise indicando sucesso da parada
   */
  async stopSession(
    sessionId: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      this.logger.log(`🛑 Parando sessão ${sessionId}`);

      await this.axiosInstance.post(`/api/sessions/${sessionId}/stop`);

      return {
        success: true,
        message: 'Sessão parada com sucesso',
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao parar sessão ${sessionId}:`, error.message);

      return {
        success: false,
        message: `Erro ao parar sessão: ${error.message}`,
      };
    }
  }

  /**
   * 🧹 Limpar QR Code de uma sessão (se necessário)
   *
   * @param sessionId - ID da sessão
   * @returns Promise indicando sucesso da limpeza
   */
  async clearQRCode(
    sessionId: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      this.logger.log(`🧹 Limpando QR Code da sessão ${sessionId}`);

      // O WAHA não tem endpoint específico para limpar QR Code
      // Geralmente o QR Code expira automaticamente ou é limpo quando conecta

      return {
        success: true,
        message: 'QR Code será limpo automaticamente quando a sessão conectar',
      };
    } catch (error) {
      this.logger.error(
        `❌ Erro ao limpar QR Code da sessão ${sessionId}:`,
        error.message,
      );

      return {
        success: false,
        message: `Erro ao limpar QR Code: ${error.message}`,
      };
    }
  }
}

/**
 * 📊 Tipos de resposta para QR Code
 */
export interface QRCodeResponse {
  success: boolean;
  sessionId: string;
  qrCode?: string; // Dados do QR Code (base64 ou string)
  qrCodeUrl?: string; // URL do QR Code (se disponível)
  expiresAt?: string; // Data de expiração
  status?: string; // Status da sessão
  error?: string; // Mensagem de erro
  message: string; // Mensagem descritiva
}

export interface QRCodeNeededResponse {
  sessionId: string;
  needsQR: boolean;
  status: string;
  error?: string;
  message: string;
}

export interface StartSessionResponse {
  success: boolean;
  sessionId: string;
  session?: any; // Dados da sessão iniciada
  error?: string; // Mensagem de erro
  message: string; // Mensagem descritiva
}
