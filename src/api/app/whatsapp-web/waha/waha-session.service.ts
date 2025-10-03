import { Injectable, Logger } from '@nestjs/common';
import { wahaConfig, wahaHeaders } from '../../../../config/waha.config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class WahaSessionService {
  private readonly logger = new Logger(WahaSessionService.name);
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: wahaConfig.baseUrl,
      timeout: wahaConfig.timeout,
      headers: wahaHeaders,
    });

    this.logger.log(
      `🚀 WahaSessionService inicializado - URL: ${wahaConfig.baseUrl}`,
    );
  }

  /**
   * 📋 Listar todas as sessões
   */
  async listSessions() {
    try {
      this.logger.log('🔄 Listando sessões do WAHA');
      const response = await this.axiosInstance.get('/api/sessions/');
      this.logger.log(`✅ Encontradas ${response.data.length} sessões`);
      return response.data;
    } catch (error) {
      this.logger.error('❌ Erro ao listar sessões:', error.message);
      throw error;
    }
  }

  /**
   * 🔍 Obter detalhes de uma sessão
   */
  async getSession(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo detalhes da sessão: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}`,
      );
      this.logger.log(`✅ Detalhes obtidos para sessão: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter sessão ${sessionId}:`, error.message);
      throw error;
    }
  }

  /**
   * 🆕 Criar nova sessão
   */
  async createSession(name: string, config?: any) {
    try {
      this.logger.log(`🔄 Criando sessão: ${name}`);

      const sessionData = {
        name: name,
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
            description: 'Sessão criada via API SuperSquad',
            created_by: 'super-squad-backend',
            created_at: new Date().toISOString(),
          },
        },
      };

      const response = await this.axiosInstance.post(
        '/api/sessions/',
        sessionData,
      );
      this.logger.log(`✅ Sessão criada: ${name}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar sessão ${name}:`, error.message);
      throw error;
    }
  }

  /**
   * 🔄 Atualizar configuração de uma sessão
   */
  async updateSession(sessionId: string, config: any) {
    try {
      this.logger.log(`🔄 Atualizando sessão: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}`,
        { config },
      );
      this.logger.log(`✅ Sessão atualizada: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao atualizar sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 🗑️ Deletar uma sessão
   */
  async deleteSession(sessionId: string) {
    try {
      this.logger.log(`🔄 Deletando sessão: ${sessionId}`);
      await this.axiosInstance.delete(`/api/sessions/${sessionId}`);
      this.logger.log(`✅ Sessão deletada: ${sessionId}`);
      return { success: true, message: 'Sessão deletada com sucesso' };
    } catch (error) {
      this.logger.error(
        `❌ Erro ao deletar sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 🚀 Iniciar uma sessão
   */
  async startSession(sessionId: string) {
    try {
      this.logger.log(`🔄 Iniciando sessão: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/start`,
      );
      this.logger.log(`✅ Sessão iniciada: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao iniciar sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 🛑 Parar uma sessão
   */
  async stopSession(sessionId: string) {
    try {
      this.logger.log(`🔄 Parando sessão: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/stop`,
      );
      this.logger.log(`✅ Sessão parada: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao parar sessão ${sessionId}:`, error.message);
      throw error;
    }
  }

  /**
   * 🔄 Reiniciar uma sessão
   */
  async restartSession(sessionId: string) {
    try {
      this.logger.log(`🔄 Reiniciando sessão: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/restart`,
      );
      this.logger.log(`✅ Sessão reiniciada: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao reiniciar sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 🚪 Fazer logout de uma sessão
   */
  async logoutSession(sessionId: string) {
    try {
      this.logger.log(`🔄 Fazendo logout da sessão: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/logout`,
      );
      this.logger.log(`✅ Logout realizado: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao fazer logout da sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 📸 Obter screenshot da sessão
   */
  async getScreenshot(sessionId: string, format: string = 'binary') {
    try {
      this.logger.log(
        `🔄 Obtendo screenshot da sessão: ${sessionId} (formato: ${format})`,
      );

      const headers: any = {};
      if (format === 'base64') {
        headers['Accept'] = 'application/json';
      }

      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/screenshot`,
        { headers },
      );
      this.logger.log(`✅ Screenshot obtido: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao obter screenshot da sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 👤 Obter informações do perfil da sessão
   */
  async getMe(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo perfil da sessão: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/me`,
      );
      this.logger.log(`✅ Perfil obtido: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao obter perfil da sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 📱 Obter QR Code da sessão
   */
  async getQRCode(sessionId: string, format: string = 'binary') {
    try {
      this.logger.log(
        `🔄 Obtendo QR Code da sessão: ${sessionId} (formato: ${format})`,
      );

      let url = `/api/${sessionId}/auth/qr`;
      const headers: any = {};

      if (format === 'base64') {
        headers['Accept'] = 'application/json';
      } else if (format === 'raw') {
        url += '?format=raw';
      }

      const response = await this.axiosInstance.get(url, { headers });
      this.logger.log(`✅ QR Code obtido: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao obter QR Code da sessão ${sessionId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 🔐 Solicitar código de pareamento
   */
  async requestPairingCode(sessionId: string, phoneNumber: string) {
    try {
      this.logger.log(
        `🔄 Solicitando código de pareamento para: ${phoneNumber}`,
      );
      const response = await this.axiosInstance.post(
        `/api/${sessionId}/auth/request-code`,
        {
          phoneNumber,
        },
      );
      this.logger.log(`✅ Código de pareamento solicitado: ${phoneNumber}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao solicitar código de pareamento:`,
        error.message,
      );
      throw error;
    }
  }
}
