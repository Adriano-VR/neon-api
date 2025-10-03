import { Injectable, Logger } from '@nestjs/common';
import { wahaConfig, wahaHeaders } from '../../../../config/waha.config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class WahaMessageService {
  private readonly logger = new Logger(WahaMessageService.name);
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: wahaConfig.baseUrl,
      timeout: wahaConfig.timeout,
      headers: wahaHeaders,
    });

    this.logger.log(
      `🚀 WahaMessageService inicializado - URL: ${wahaConfig.baseUrl}`,
    );
  }

  /**
   * 📤 Enviar mensagem de texto
   */
  async sendTextMessage(
    sessionId: string,
    to: string,
    text: string,
    options?: any,
  ) {
    try {
      this.logger.log(
        `🔄 Enviando mensagem de texto - Sessão: ${sessionId}, Para: ${to}`,
      );

      const messageData = {
        chatId: `${to}@c.us`,
        text,
        ...options,
      };

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/send/text`,
        messageData,
      );

      this.logger.log(`✅ Mensagem de texto enviada - ID: ${response.data.id}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao enviar mensagem de texto:`, error.message);
      throw error;
    }
  }

  /**
   * 📤 Enviar mensagem de mídia
   */
  async sendMediaMessage(
    sessionId: string,
    to: string,
    media: any,
    caption?: string,
    options?: any,
  ) {
    try {
      this.logger.log(
        `🔄 Enviando mensagem de mídia - Sessão: ${sessionId}, Para: ${to}, Tipo: ${media.type}`,
      );

      const messageData = {
        chatId: `${to}@c.us`,
        media,
        caption,
        ...options,
      };

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/send/media`,
        messageData,
      );

      this.logger.log(`✅ Mensagem de mídia enviada - ID: ${response.data.id}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao enviar mensagem de mídia:`, error.message);
      throw error;
    }
  }

  /**
   * 📤 Enviar mensagem de localização
   */
  async sendLocationMessage(
    sessionId: string,
    to: string,
    location: any,
    options?: any,
  ) {
    try {
      this.logger.log(
        `🔄 Enviando mensagem de localização - Sessão: ${sessionId}, Para: ${to}`,
      );

      const messageData = {
        chatId: `${to}@c.us`,
        location,
        ...options,
      };

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/send/location`,
        messageData,
      );

      this.logger.log(
        `✅ Mensagem de localização enviada - ID: ${response.data.id}`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao enviar mensagem de localização:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 📤 Enviar mensagem de contato
   */
  async sendContactMessage(
    sessionId: string,
    to: string,
    contact: any,
    options?: any,
  ) {
    try {
      this.logger.log(
        `🔄 Enviando mensagem de contato - Sessão: ${sessionId}, Para: ${to}`,
      );

      const messageData = {
        chatId: `${to}@c.us`,
        contact,
        ...options,
      };

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/send/contact`,
        messageData,
      );

      this.logger.log(
        `✅ Mensagem de contato enviada - ID: ${response.data.id}`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao enviar mensagem de contato:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 📥 Obter mensagens de um chat
   */
  async getMessages(
    sessionId: string,
    chatId: string,
    options: { limit?: number; offset?: number } = {},
  ) {
    try {
      this.logger.log(
        `🔄 Obtendo mensagens - Sessão: ${sessionId}, Chat: ${chatId}`,
      );

      const params = new URLSearchParams({
        chatId,
        limit: (options.limit || 50).toString(),
        offset: (options.offset || 0).toString(),
      });

      const response = await this.axiosInstance.get(
        `/api/${sessionId}/messages?${params}`,
      );

      this.logger.log(
        `✅ Mensagens obtidas - ${response.data.messages?.length || 0} mensagens`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter mensagens:`, error.message);
      throw error;
    }
  }

  /**
   * ✅ Marcar mensagens como lidas
   */
  async markMessagesAsRead(
    sessionId: string,
    chatId: string,
    messageIds?: string[],
  ) {
    try {
      this.logger.log(
        `🔄 Marcando mensagens como lidas - Sessão: ${sessionId}, Chat: ${chatId}`,
      );

      const data = {
        chatId,
        messageIds: messageIds || [],
      };

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/messages/read`,
        data,
      );

      this.logger.log(`✅ Mensagens marcadas como lidas`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao marcar mensagens como lidas:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * ⌨️ Enviar indicador de digitação
   */
  async sendTypingIndicator(
    sessionId: string,
    chatId: string,
    duration: number = 5000,
  ) {
    try {
      this.logger.log(
        `🔄 Enviando indicador de digitação - Sessão: ${sessionId}, Chat: ${chatId}, Duração: ${duration}ms`,
      );

      const data = {
        chatId,
        duration,
      };

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/messages/typing`,
        data,
      );

      this.logger.log(`✅ Indicador de digitação enviado`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao enviar indicador de digitação:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 📤 Enviar mensagem genérica (método flexível)
   */
  async sendMessage(sessionId: string, messageData: any) {
    try {
      this.logger.log(`🔄 Enviando mensagem genérica - Sessão: ${sessionId}`);

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/send`,
        messageData,
      );

      this.logger.log(`✅ Mensagem enviada - ID: ${response.data.id}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao enviar mensagem:`, error.message);
      throw error;
    }
  }

  /**
   * 📥 Obter mensagens recebidas
   */
  async getReceivedMessages(
    sessionId: string,
    options: { limit?: number; offset?: number; fromMe?: boolean } = {},
  ) {
    try {
      this.logger.log(`🔄 Obtendo mensagens recebidas - Sessão: ${sessionId}`);

      const params = new URLSearchParams({
        limit: (options.limit || 50).toString(),
        offset: (options.offset || 0).toString(),
      });

      if (options.fromMe !== undefined) {
        params.append('fromMe', options.fromMe.toString());
      }

      const response = await this.axiosInstance.get(
        `/api/${sessionId}/messages?${params}`,
      );

      this.logger.log(
        `✅ Mensagens recebidas obtidas - ${response.data.messages?.length || 0} mensagens`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter mensagens recebidas:`, error.message);
      throw error;
    }
  }

  /**
   * 🔄 Reenviar mensagem
   */
  async resendMessage(sessionId: string, messageId: string, to: string) {
    try {
      this.logger.log(
        `🔄 Reenviando mensagem - Sessão: ${sessionId}, MessageId: ${messageId}, Para: ${to}`,
      );

      const data = {
        messageId,
        to,
      };

      const response = await this.axiosInstance.post(
        `/api/${sessionId}/messages/resend`,
        data,
      );

      this.logger.log(`✅ Mensagem reenviada - ID: ${response.data.id}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao reenviar mensagem:`, error.message);
      throw error;
    }
  }

  /**
   * 🗑️ Deletar mensagem
   */
  async deleteMessage(sessionId: string, messageId: string) {
    try {
      this.logger.log(
        `🔄 Deletando mensagem - Sessão: ${sessionId}, MessageId: ${messageId}`,
      );

      const response = await this.axiosInstance.delete(
        `/api/${sessionId}/messages/${messageId}`,
      );

      this.logger.log(`✅ Mensagem deletada`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao deletar mensagem:`, error.message);
      throw error;
    }
  }
}
