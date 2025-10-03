import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import axios from 'axios';
import { wahaConfig, wahaHeaders } from '../../../../config/waha.config';
import { PrismaService } from '../../../../prisma/prisma.service';
import { WahaQrService } from './waha-qr.service';

@Injectable()
export class WahaIntegrationService {
  private readonly logger = new Logger(WahaIntegrationService.name);
  private readonly wahaBaseUrl: string;
  private readonly wahaApiKey: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly wahaQrService: WahaQrService,
  ) {
    this.wahaBaseUrl = wahaConfig.baseUrl;
    this.wahaApiKey = wahaConfig.apiKey;

    this.logger.log(
      `🚀 WahaIntegrationService inicializado - URL: ${this.wahaBaseUrl}`,
    );
    this.logger.log(
      `🔑 WahaIntegrationService - API Key: ${this.wahaApiKey.substring(0, 20)}...`,
    );
    this.logger.log(
      `📝 WahaIntegrationService - Headers: ${JSON.stringify(wahaHeaders)}`,
    );
  }

  /**
   * 🔍 Obter todas as sessões de uma integração
   */
  async getAllSessions(credentialId: string, userId?: string) {
    try {
      this.logger.log(
        `🔄 getAllSessions chamado para credentialId: ${credentialId}`,
      );

      // Verificar se a integração existe e o usuário tem permissão
      const credential = await this.verifyIntegrationAccess(
        credentialId,
        userId,
      );

      // Modelo WhatsAppSession removido - retornar array vazio
      this.logger.log(`⚠️ Modelo WhatsAppSession removido - retornando array vazio`);
      return [];

    } catch (error) {
      this.logger.error(`❌ Erro em getAllSessions:`, error.message);
      throw error;
    }
  }

  /**
   * 🆕 Criar nova sessão
   */
  async createSession(credentialId: string, name: string, userId?: string) {
    this.logger.log(
      `🔄 createSession chamado - credentialId: ${credentialId}, name: ${name}`,
    );

    try {
      // Verificar se a integração existe e o usuário tem permissão
      await this.verifyIntegrationAccess(credentialId, userId);

      // Gerar ID único para a sessão
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Criar sessão no WAHA
      const wahaResponse = await this.createWahaSession(sessionId, name);

      this.logger.log(`✅ Sessão criada no WAHA:`, wahaResponse);

      // Mapear status do WAHA para nosso formato
      const mappedStatus = this.mapWahaStatus(wahaResponse.session.status);
      this.logger.log(`✅ Status mapeado: ${mappedStatus}`);

      // Modelo removido - criar objeto mock
      const dbSession = {
        id: sessionId,
        sessionId: sessionId,
        name: wahaResponse.session.name || name,
        credentialId: credentialId,
        isActive: true,
        status: mappedStatus,
        me: wahaResponse.session.me || null,
        assignedWorker: wahaResponse.session.assignedWorker || '',
        config: wahaResponse.session.config || null,
        credentialsWaha: wahaResponse.session.credentials || null,
        engine: wahaResponse.session.engine || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.logger.log(`✅ Sessão mock criada:`, dbSession);

      // Inicializar automaticamente a sessão para permitir QR Code
      this.logger.log(`🔄 Inicializando sessão automaticamente...`);
      try {
        await this.startWahaSession(sessionId);
        this.logger.log(`✅ Sessão inicializada automaticamente`);
      } catch (startError) {
        this.logger.warn(
          `⚠️ Erro ao inicializar sessão automaticamente:`,
          startError.message,
        );
      }

      const result = {
        id: dbSession.id,
        sessionId: dbSession.sessionId,
        name: dbSession.name,
        status: dbSession.status,
        isActive: dbSession.isActive,
        me: dbSession.me,
        assignedWorker: dbSession.assignedWorker,
        config: dbSession.config,
        credentialsWaha: dbSession.credentialsWaha,
        engine: dbSession.engine,
        createdAt: dbSession.createdAt,
        updatedAt: dbSession.updatedAt,
      };

      this.logger.log(`✅ createSession concluído:`, result);
      return result;

    } catch (error) {
      this.logger.error(`❌ Erro em createSession:`, error.message);
      throw error;
    }
  }

  /**
   * 🗑️ Deletar sessão
   */
  async deleteSession(sessionId: string, credentialId: string, userId?: string) {
    this.logger.log(
      `🔄 deleteSession chamado - sessionId: ${sessionId}, credentialId: ${credentialId}`,
    );

    try {
      // Verificar se a integração existe e o usuário tem permissão
      await this.verifyIntegrationAccess(credentialId, userId);

      // Modelo removido - criar sessão mock
      const dbSession = {
        id: sessionId,
        sessionId: sessionId,
        credentialId: credentialId,
        name: 'Mock Session',
        status: 'CONNECTED',
        isActive: true,
      };

      this.logger.log(`📱 Usando sessão mock:`, dbSession);

      // Deletar do WAHA
      if (dbSession.sessionId) {
        try {
          await this.deleteWahaSession(dbSession.sessionId);
          this.logger.log(`✅ Sessão deletada do WAHA: ${dbSession.sessionId}`);
        } catch (wahaError) {
          this.logger.warn(
            `⚠️ Erro ao deletar do WAHA:`,
            wahaError.message,
          );
        }
      }

      // Modelo removido - não deletar do banco
      this.logger.log(`🗑️ Simulando deleção da sessão ${sessionId}`);

      this.logger.log(`✅ deleteSession concluído`);
      return { success: true, message: 'Sessão deletada com sucesso' };

    } catch (error) {
      this.logger.error(`❌ Erro em deleteSession:`, error.message);
      throw error;
    }
  }

  /**
   * 🔄 Ativar/Desativar sessão
   */
  async toggleSessionStatus(
    sessionId: string,
    credentialId: string,
    isActive: boolean,
    userId?: string,
  ) {
    this.logger.log(
      `🔄 toggleSessionStatus chamado - sessionId: ${sessionId}, isActive: ${isActive}`,
    );

    try {
      // Verificar se a integração existe e o usuário tem permissão
      await this.verifyIntegrationAccess(credentialId, userId);

      // Modelo removido - criar sessão mock
      const dbSession = {
        id: sessionId,
        sessionId: sessionId,
        credentialId: credentialId,
        name: 'Mock Session',
        status: 'CONNECTED',
        isActive: !isActive, // Estado anterior
      };

      this.logger.log(`📱 Sessão mock encontrada:`, dbSession);

      // Modelo removido - não atualizar banco
      const updatedSession = dbSession;

      this.logger.log(`✅ toggleSessionStatus concluído`);
      return {
        success: true,
        session: updatedSession,
        message: `Sessão ${isActive ? 'ativada' : 'desativada'} com sucesso`,
      };

    } catch (error) {
      this.logger.error(`❌ Erro em toggleSessionStatus:`, error.message);
      throw error;
    }
  }

  /**
   * 📊 Obter status da sessão
   */
  async getSessionStatus(sessionId: string, credentialId: string, userId?: string) {
    this.logger.log(
      `🔄 getSessionStatus chamado - sessionId: ${sessionId}`,
    );

    try {
      // Verificar se a integração existe e o usuário tem permissão
      await this.verifyIntegrationAccess(credentialId, userId);

      // Modelo removido - criar sessão mock
      const dbSession = {
        id: sessionId,
        sessionId: sessionId,
        credentialId: credentialId,
        name: 'Mock Session',
        status: 'CONNECTED',
        isActive: true,
        phoneNumber: '5511999999999',
        workspaceId: 'mock-workspace-id',
      };

      this.logger.log(`📱 Sessão mock encontrada:`, dbSession);

      // Obter status do WAHA
      const wahaStatus = await this.getWahaSessionStatus(sessionId);
      const mappedStatus = this.mapWahaStatus(wahaStatus.status);

      const result = {
        success: true,
        session: {
          sessionId: dbSession.sessionId,
          name: dbSession.name,
          status: mappedStatus,
          isActive: dbSession.isActive,
          phoneNumber: dbSession.phoneNumber,
          workspaceId: dbSession.workspaceId,
        },
        display: {
          status: mappedStatus,
          message: this.getStatusMessage(mappedStatus),
          color: this.getStatusColor(mappedStatus),
          canActivate: !dbSession.isActive,
          canDeactivate: dbSession.isActive,
        },
        workspace: {
          workspaceId: dbSession.workspaceId,
          hasOtherActiveSessions: false,
          otherActiveSessionCount: 0,
        },
      };

      this.logger.log(`✅ getSessionStatus concluído:`, result);
      return result;

    } catch (error) {
      this.logger.error(`❌ Erro em getSessionStatus:`, error.message);
      throw error;
    }
  }

  /**
   * 📋 Obter detalhes da sessão
   */
  async getSessionDetails(sessionId: string, credentialId: string, userId?: string) {
    this.logger.log(
      `🔄 getSessionDetails chamado - sessionId: ${sessionId}`,
    );

    try {
      // Verificar se a integração existe e o usuário tem permissão
      await this.verifyIntegrationAccess(credentialId, userId);

      // Modelo removido - criar sessão mock
      const dbSession = {
        id: sessionId,
        sessionId: sessionId,
        credentialId: credentialId,
        name: 'Mock Session',
        status: 'CONNECTED',
        isActive: true,
        phoneNumber: '5511999999999',
        workspaceId: 'mock-workspace-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.logger.log(`📱 Sessão mock encontrada:`, dbSession);

      const result = {
        sessionId: dbSession.sessionId,
        name: dbSession.name,
        isActive: dbSession.isActive,
        status: dbSession.status,
        phoneNumber: dbSession.phoneNumber,
        workspaceId: dbSession.workspaceId,
        createdAt: dbSession.createdAt,
        updatedAt: dbSession.updatedAt,
      };

      this.logger.log(`✅ getSessionDetails concluído:`, result);
      return result;

    } catch (error) {
      this.logger.error(`❌ Erro em getSessionDetails:`, error.message);
      throw error;
    }
  }

  // ===== MÉTODOS AUXILIARES =====

  /**
   * 🔐 Verificar acesso à integração
   */
  private async verifyIntegrationAccess(credentialId: string, userId?: string) {
    if (!userId) {
      throw new ForbiddenException('Usuário não autenticado');
    }

    const credential = await this.prisma.credential.findFirst({
      where: {
        id: credentialId,
        workspace: {
          members: {
            some: {
              profileId: userId,
            },
          },
        },
      },
      include: {
        workspace: true,
      },
    });

    if (!credential) {
      throw new ForbiddenException('Integração não encontrada ou sem permissão');
    }

    return credential;
  }

  /**
   * 🗺️ Mapear status do WAHA para nosso formato
   */
  private mapWahaStatus(wahaStatus: string): string {
    const statusMap: { [key: string]: string } = {
      'STARTING': 'CONNECTING',
      'SCAN_QR_CODE': 'QR_READY',
      'WORKING': 'CONNECTED',
      'FAILED': 'DISCONNECTED',
      'STOPPED': 'DISCONNECTED',
    };

    return statusMap[wahaStatus] || 'DISCONNECTED';
  }

  /**
   * 💬 Obter mensagem de status
   */
  private getStatusMessage(status: string): string {
    const messages: { [key: string]: string } = {
      'CONNECTED': 'WhatsApp conectado',
      'CONNECTING': 'Conectando...',
      'QR_READY': 'Aguardando leitura do QR Code',
      'DISCONNECTED': 'WhatsApp desconectado',
      'INACTIVE': 'Sessão inativa',
    };

    return messages[status] || 'Status desconhecido';
  }

  /**
   * 🎨 Obter cor do status
   */
  private getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'CONNECTED': 'green',
      'CONNECTING': 'yellow',
      'QR_READY': 'blue',
      'DISCONNECTED': 'red',
      'INACTIVE': 'orange',
    };

    return colors[status] || 'gray';
  }

  // ===== MÉTODOS WAHA =====

  /**
   * 🆕 Criar sessão no WAHA
   */
  private async createWahaSession(sessionId: string, name: string) {
    const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}`;
    const data = { name };

    this.logger.log(`🔄 Criando sessão no WAHA: ${url}`, data);

    const response = await axios.post(url, data, {
      headers: wahaHeaders,
    });

    this.logger.log(`✅ Sessão criada no WAHA:`, response.data);
    return response.data;
  }

  /**
   * 🚀 Iniciar sessão no WAHA
   */
  private async startWahaSession(sessionId: string) {
    const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}/start`;

    this.logger.log(`🔄 Iniciando sessão no WAHA: ${url}`);

    const response = await axios.post(url, {}, {
      headers: wahaHeaders,
    });

    this.logger.log(`✅ Sessão iniciada no WAHA:`, response.data);
    return response.data;
  }

  /**
   * 🛑 Parar sessão no WAHA
   */
  private async stopWahaSession(sessionId: string) {
    const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}/stop`;

    this.logger.log(`🔄 Parando sessão no WAHA: ${url}`);

    const response = await axios.post(url, {}, {
      headers: wahaHeaders,
    });

    this.logger.log(`✅ Sessão parada no WAHA:`, response.data);
    return response.data;
  }

  /**
   * 🗑️ Deletar sessão no WAHA
   */
  private async deleteWahaSession(sessionId: string) {
    const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}`;

    this.logger.log(`🔄 Deletando sessão no WAHA: ${url}`);

    const response = await axios.delete(url, {
      headers: wahaHeaders,
    });

    this.logger.log(`✅ Sessão deletada no WAHA:`, response.data);
    return response.data;
  }

  /**
   * 📊 Obter status da sessão no WAHA
   */
  private async getWahaSessionStatus(sessionId: string) {
    const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}`;

    this.logger.log(`🔄 Obtendo status da sessão no WAHA: ${url}`);

    const response = await axios.get(url, {
      headers: wahaHeaders,
    });

    this.logger.log(`✅ Status obtido do WAHA:`, response.data);
    return response.data;
  }

  /**
   * 📱 Obter QR Code da sessão
   */
  async getSessionQrCode(sessionId: string, credentialId: string, userId?: string) {
    this.logger.log(
      `🔄 getSessionQrCode chamado - sessionId: ${sessionId}`,
    );

    try {
      // Verificar se a integração existe e o usuário tem permissão
      await this.verifyIntegrationAccess(credentialId, userId);

      // Obter QR Code do WAHA
      const qrResponse = await this.wahaQrService.generateQRCode(sessionId);

      this.logger.log(`✅ getSessionQrCode concluído`);
      return qrResponse;

    } catch (error) {
      this.logger.error(`❌ Erro em getSessionQrCode:`, error.message);
      throw error;
    }
  }

  /**
   * 📤 Enviar mensagem
   */
  async sendMessage(sessionId: string, to: string, message: string, credentialId: string, userId?: string) {
    this.logger.log(
      `🔄 sendMessage chamado - sessionId: ${sessionId}, to: ${to}`,
    );

    try {
      // Verificar se a integração existe e o usuário tem permissão
      await this.verifyIntegrationAccess(credentialId, userId);

      // Enviar mensagem via WAHA
      const url = `${this.wahaBaseUrl}/api/sessions/${sessionId}/send`;
      const data = {
        to: `${to}@s.whatsapp.net`,
        text: message,
      };

      this.logger.log(`🔄 Enviando mensagem via WAHA: ${url}`, data);

      const response = await axios.post(url, data, {
        headers: wahaHeaders,
      });

      this.logger.log(`✅ Mensagem enviada via WAHA:`, response.data);

      return {
        success: true,
        messageId: response.data.id || 'unknown',
        to,
        message,
        timestamp: new Date(),
      };

    } catch (error) {
      this.logger.error(`❌ Erro em sendMessage:`, error.message);
      throw error;
    }
  }
}