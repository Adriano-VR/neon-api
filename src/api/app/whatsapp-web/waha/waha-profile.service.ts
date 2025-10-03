import { Injectable, Logger } from '@nestjs/common';
import { wahaConfig, wahaHeaders } from '../../../../config/waha.config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class WahaProfileService {
  private readonly logger = new Logger(WahaProfileService.name);
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: wahaConfig.baseUrl,
      timeout: wahaConfig.timeout,
      headers: wahaHeaders,
    });

    this.logger.log(
      `🚀 WahaProfileService inicializado - URL: ${wahaConfig.baseUrl}`,
    );
  }

  /**
   * 👤 Obter informações do perfil
   */
  async getProfile(sessionId: string) {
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
   * ✏️ Atualizar nome de exibição
   */
  async updatePushName(sessionId: string, pushName: string) {
    try {
      this.logger.log(
        `🔄 Atualizando nome de exibição: ${sessionId} -> ${pushName}`,
      );
      const response = await this.axiosInstance.put(
        `/api/sessions/${sessionId}/profile/push-name`,
        {
          pushName,
        },
      );
      this.logger.log(`✅ Nome de exibição atualizado: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao atualizar nome de exibição:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 🏢 Atualizar perfil de negócio
   */
  async updateBusinessProfile(sessionId: string, businessProfile: any) {
    try {
      this.logger.log(`🔄 Atualizando perfil de negócio: ${sessionId}`);
      const response = await this.axiosInstance.put(
        `/api/sessions/${sessionId}/profile/business`,
        {
          businessProfile,
        },
      );
      this.logger.log(`✅ Perfil de negócio atualizado: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `❌ Erro ao atualizar perfil de negócio:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * 📸 Atualizar foto do perfil
   */
  async updateProfilePicture(
    sessionId: string,
    image: string,
    type: string = 'image/jpeg',
  ) {
    try {
      this.logger.log(`🔄 Atualizando foto do perfil: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/profile/picture`,
        {
          image,
          type,
        },
      );
      this.logger.log(`✅ Foto do perfil atualizada: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao atualizar foto do perfil:`, error.message);
      throw error;
    }
  }

  /**
   * 📸 Obter foto do perfil
   */
  async getProfilePicture(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo foto do perfil: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/profile/picture`,
      );
      this.logger.log(`✅ Foto do perfil obtida: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter foto do perfil:`, error.message);
      throw error;
    }
  }

  /**
   * 📝 Criar status
   */
  async createStatus(sessionId: string, type: string, content: any) {
    try {
      this.logger.log(`🔄 Criando status: ${sessionId}, Tipo: ${type}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/status`,
        {
          type,
          content,
        },
      );
      this.logger.log(`✅ Status criado: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar status:`, error.message);
      throw error;
    }
  }

  /**
   * 📝 Obter status
   */
  async getStatus(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo status: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/status`,
      );
      this.logger.log(`✅ Status obtidos: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter status:`, error.message);
      throw error;
    }
  }

  /**
   * 👥 Criar contato
   */
  async createContact(sessionId: string, contact: any) {
    try {
      this.logger.log(`🔄 Criando contato: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/contacts`,
        {
          contact,
        },
      );
      this.logger.log(`✅ Contato criado: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar contato:`, error.message);
      throw error;
    }
  }

  /**
   * 👥 Obter contatos
   */
  async getContacts(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo contatos: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/contacts`,
      );
      this.logger.log(`✅ Contatos obtidos: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter contatos:`, error.message);
      throw error;
    }
  }

  /**
   * 👤 Obter contato específico
   */
  async getContact(sessionId: string, contactId: string) {
    try {
      this.logger.log(
        `🔄 Obtendo contato: ${sessionId}, ContactId: ${contactId}`,
      );
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/contacts/${contactId}`,
      );
      this.logger.log(`✅ Contato obtido: ${contactId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter contato:`, error.message);
      throw error;
    }
  }

  /**
   * ✏️ Atualizar contato
   */
  async updateContact(sessionId: string, contactId: string, contact: any) {
    try {
      this.logger.log(
        `🔄 Atualizando contato: ${sessionId}, ContactId: ${contactId}`,
      );
      const response = await this.axiosInstance.put(
        `/api/sessions/${sessionId}/contacts/${contactId}`,
        {
          contact,
        },
      );
      this.logger.log(`✅ Contato atualizado: ${contactId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao atualizar contato:`, error.message);
      throw error;
    }
  }

  /**
   * 💬 Criar chat
   */
  async createChat(sessionId: string, chat: any) {
    try {
      this.logger.log(`🔄 Criando chat: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/chats`,
        {
          chat,
        },
      );
      this.logger.log(`✅ Chat criado: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar chat:`, error.message);
      throw error;
    }
  }

  /**
   * 💬 Obter chats
   */
  async getChats(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo chats: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/chats`,
      );
      this.logger.log(`✅ Chats obtidos: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter chats:`, error.message);
      throw error;
    }
  }

  /**
   * 💬 Obter chat específico
   */
  async getChat(sessionId: string, chatId: string) {
    try {
      this.logger.log(`🔄 Obtendo chat: ${sessionId}, ChatId: ${chatId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/chats/${chatId}`,
      );
      this.logger.log(`✅ Chat obtido: ${chatId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter chat:`, error.message);
      throw error;
    }
  }

  /**
   * 🏷️ Obter labels
   */
  async getLabels(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo labels: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/labels`,
      );
      this.logger.log(`✅ Labels obtidos: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter labels:`, error.message);
      throw error;
    }
  }

  /**
   * 🏷️ Criar label
   */
  async createLabel(sessionId: string, label: any) {
    try {
      this.logger.log(`🔄 Criando label: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/labels`,
        {
          label,
        },
      );
      this.logger.log(`✅ Label criado: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao criar label:`, error.message);
      throw error;
    }
  }

  /**
   * 🏷️ Atualizar label
   */
  async updateLabel(sessionId: string, labelId: string, label: any) {
    try {
      this.logger.log(
        `🔄 Atualizando label: ${sessionId}, LabelId: ${labelId}`,
      );
      const response = await this.axiosInstance.put(
        `/api/sessions/${sessionId}/labels/${labelId}`,
        {
          label,
        },
      );
      this.logger.log(`✅ Label atualizado: ${labelId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao atualizar label:`, error.message);
      throw error;
    }
  }

  /**
   * 🏷️ Deletar label
   */
  async deleteLabel(sessionId: string, labelId: string) {
    try {
      this.logger.log(`🔄 Deletando label: ${sessionId}, LabelId: ${labelId}`);
      const response = await this.axiosInstance.delete(
        `/api/sessions/${sessionId}/labels/${labelId}`,
      );
      this.logger.log(`✅ Label deletado: ${labelId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao deletar label:`, error.message);
      throw error;
    }
  }

  /**
   * 📞 Obter chamadas
   */
  async getCalls(sessionId: string) {
    try {
      this.logger.log(`🔄 Obtendo chamadas: ${sessionId}`);
      const response = await this.axiosInstance.get(
        `/api/sessions/${sessionId}/calls`,
      );
      this.logger.log(`✅ Chamadas obtidas: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao obter chamadas:`, error.message);
      throw error;
    }
  }

  /**
   * 📞 Fazer chamada
   */
  async makeCall(sessionId: string, callData: any) {
    try {
      this.logger.log(`🔄 Fazendo chamada: ${sessionId}`);
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/calls`,
        callData,
      );
      this.logger.log(`✅ Chamada iniciada: ${sessionId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao fazer chamada:`, error.message);
      throw error;
    }
  }

  /**
   * 📞 Finalizar chamada
   */
  async endCall(sessionId: string, callId: string) {
    try {
      this.logger.log(
        `🔄 Finalizando chamada: ${sessionId}, CallId: ${callId}`,
      );
      const response = await this.axiosInstance.post(
        `/api/sessions/${sessionId}/calls/${callId}/end`,
      );
      this.logger.log(`✅ Chamada finalizada: ${callId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`❌ Erro ao finalizar chamada:`, error.message);
      throw error;
    }
  }
}
