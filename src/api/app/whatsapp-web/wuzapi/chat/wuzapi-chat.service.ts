import { Injectable, Logger } from '@nestjs/common';
import { Contact, Dialog } from '@prisma/client';
import { DialogService } from 'src/api/dialog/dialog.service';
import { ThreadService } from 'src/api/thread/thread.service';
import { WebhookRequest } from 'src/types/webhook-request';
import { WuzapiApiService } from '../services/wuzapi-api.service';
import {
  ChatPresenceRequest,
  DeleteMessageRequest,
  DownloadMediaRequest,
  DownloadMediaResponse,
  MarkReadRequest,
  MessageAudioRequest,
  MessageButtonsRequest,
  MessageContactRequest,
  MessageDocumentRequest,
  MessageImageRequest,
  MessageListRequest,
  MessageLocationRequest,
  MessagePollRequest,
  MessageResponse,
  MessageStickerRequest,
  MessageTemplateRequest,
  MessageTextRequest,
  MessageVideoRequest,
  ReactionRequest,
  WuzapiResponse,
} from '../types/wuzapi.types';

/**
 * 🎯 Service para operações de chat do WuzAPI
 *
 * Gerencia envio de mensagens, reações, download de mídia e
 * outras operações relacionadas ao chat do WhatsApp.
 */
@Injectable()
export class WuzapiChatService {
  private readonly logger = new Logger(WuzapiChatService.name);

  constructor(
    private readonly wuzapiApiService: WuzapiApiService,
    private readonly threadService: ThreadService,
    private readonly dialogService: DialogService,
  ) {}

  /**
   * Envia mensagem de texto
   */
  async sendText(
    userToken: string,
    messageData: MessageTextRequest,
  ): Promise<{
    wuzapiResponse: WuzapiResponse<MessageResponse>;
    dialog: Dialog;
  }> {
    this.logger.log(`Enviando mensagem de texto para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    const thread = await this.threadService.findOne(messageData.threadId);

    if (!thread) {
      throw new Error('Thread not found');
    }

    try {
      // Implementar retry logic com 3 tentativas
      let response;
      let lastError;

      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          this.logger.log(
            `🔄 Tentativa ${attempt}/3 de envio de mensagem para: ${messageData.Phone}`,
          );

          response = await this.wuzapiApiService.post<
            WuzapiResponse<MessageResponse>
          >('/chat/send/text', messageData);

          this.logger.log(
            `✅ Mensagem enviada com sucesso na tentativa ${attempt}`,
          );
          break;
        } catch (error) {
          lastError = error;
          this.logger.warn(
            `⚠️ Tentativa ${attempt}/3 falhou: ${error.message}`,
          );

          if (attempt < 3) {
            // Aguardar antes da próxima tentativa (backoff exponencial)
            const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
            this.logger.log(
              `⏳ Aguardando ${delay}ms antes da próxima tentativa...`,
            );
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }

      if (!response) {
        throw lastError;
      }

      const dialog = await this.createDialog({
        contact: messageData.contact,
        message: messageData.Body,
        timestamp: response.data.Timestamp,
        threadId: thread.id,
        sender: messageData.sender,
      });

      return {
        wuzapiResponse: response,
        dialog: dialog,
      };
    } catch (error) {
      this.logger.error(
        `❌ Falha ao enviar mensagem após 3 tentativas: ${error.message}`,
      );

      const dialog = await this.createErrorDialog({
        contact: messageData.contact,
        message: messageData.Body,
        timestamp: new Date().toISOString(),
        threadId: thread.id,
        sender: messageData.sender,
        error: error.message || 'Erro ao enviar mensagem',
      });
      return {
        wuzapiResponse: error,
        dialog: dialog,
      };
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Edita mensagem previamente enviada
   */
  async editMessage(
    userToken: string,
    editData: {
      Id: string;
      Phone: string;
      Body: string;
    },
  ): Promise<WuzapiResponse<{ Details: string }>> {
    this.logger.log(`Editando mensagem: ${editData.Id}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<{ Details: string }>
      >('/chat/send/edit', editData);
      this.logger.log('Mensagem editada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia mensagem de imagem
   */
  async sendImage(
    userToken: string,
    messageData: MessageImageRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando imagem para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/image', messageData);
      this.logger.log('Imagem enviada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia mensagem de áudio
   */
  async sendAudio(
    userToken: string,
    messageData: MessageAudioRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando áudio para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/audio', messageData);
      this.logger.log('Áudio enviado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia mensagem de vídeo
   */
  async sendVideo(
    userToken: string,
    messageData: MessageVideoRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando vídeo para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/video', messageData);
      this.logger.log('Vídeo enviado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia documento
   */
  async sendDocument(
    userToken: string,
    messageData: MessageDocumentRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando documento para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/document', messageData);
      this.logger.log('Documento enviado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia sticker
   */
  async sendSticker(
    userToken: string,
    messageData: MessageStickerRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando sticker para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/sticker', messageData);
      this.logger.log('Sticker enviado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia localização
   */
  async sendLocation(
    userToken: string,
    messageData: MessageLocationRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando localização para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/location', messageData);
      this.logger.log('Localização enviada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia contato
   */
  async sendContact(
    userToken: string,
    messageData: MessageContactRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando contato para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/contact', messageData);
      this.logger.log('Contato enviado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia template de mensagem
   */
  async sendTemplate(
    userToken: string,
    messageData: MessageTemplateRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando template para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/template', messageData);
      this.logger.log('Template enviado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia mensagem com botões
   */
  async sendButtons(
    userToken: string,
    messageData: MessageButtonsRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando botões para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/buttons', messageData);
      this.logger.log('Botões enviados com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia mensagem de lista
   */
  async sendList(
    userToken: string,
    messageData: MessageListRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando lista para: ${messageData.Phone}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/list', messageData);
      this.logger.log('Lista enviada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Envia enquete para grupo
   */
  async sendPoll(
    userToken: string,
    messageData: MessagePollRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Enviando enquete para grupo: ${messageData.Group}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/send/poll', messageData);
      this.logger.log('Enquete enviada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Deleta mensagem
   */
  async deleteMessage(
    userToken: string,
    deleteData: DeleteMessageRequest,
  ): Promise<WuzapiResponse<{ Details: string }>> {
    this.logger.log(`Deletando mensagem: ${deleteData.Id}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<{ Details: string }>
      >('/chat/delete', deleteData);
      this.logger.log('Mensagem deletada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Marca mensagens como lidas
   */
  async markAsRead(
    userToken: string,
    markData: MarkReadRequest,
  ): Promise<WuzapiResponse<{ Details: string }>> {
    this.logger.log(
      `Marcando mensagens como lidas: ${markData.Id.length} mensagens`,
    );

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<{ Details: string }>
      >('/chat/markread', markData);
      this.logger.log('Mensagens marcadas como lidas com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Reage a uma mensagem
   */
  async reactToMessage(
    userToken: string,
    reactionData: ReactionRequest,
  ): Promise<WuzapiResponse<MessageResponse>> {
    this.logger.log(`Reagindo à mensagem: ${reactionData.Id}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<MessageResponse>
      >('/chat/react', reactionData);
      this.logger.log('Reação enviada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Baixa imagem de uma mensagem
   */
  async downloadImage(
    userToken: string,
    downloadData: DownloadMediaRequest,
  ): Promise<WuzapiResponse<DownloadMediaResponse>> {
    this.logger.log('Baixando imagem de mensagem');

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<DownloadMediaResponse>
      >('/chat/downloadimage', downloadData);
      this.logger.log('Imagem baixada com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Baixa vídeo de uma mensagem
   */
  async downloadVideo(
    userToken: string,
    downloadData: DownloadMediaRequest,
  ): Promise<WuzapiResponse<DownloadMediaResponse>> {
    this.logger.log('Baixando vídeo de mensagem');

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<DownloadMediaResponse>
      >('/chat/downloadvideo', downloadData);
      this.logger.log('Vídeo baixado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Baixa documento de uma mensagem
   */
  async downloadDocument(
    userToken: string,
    downloadData: DownloadMediaRequest,
  ): Promise<WuzapiResponse<DownloadMediaResponse>> {
    this.logger.log('Baixando documento de mensagem');

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<DownloadMediaResponse>
      >('/chat/downloaddocument', downloadData);
      this.logger.log('Documento baixado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  /**
   * Define presença do chat
   */
  async setChatPresence(
    userToken: string,
    presenceData: ChatPresenceRequest,
  ): Promise<WuzapiResponse<{ Details: string }>> {
    this.logger.log(`Definindo presença do chat: ${presenceData.State}`);

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<{ Details: string }>
      >('/chat/presence', presenceData);
      this.logger.log('Presença do chat definida com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }

  async createDialog({
    contact,
    message,
    timestamp,
    threadId,
    sender,
  }: {
    contact: Contact;
    message: string;
    timestamp: string;
    threadId: string;
    sender: WebhookRequest['sender'];
  }): Promise<Dialog> {
    const data: Omit<WebhookRequest, 'session_id'> = {
      sender: sender,
      destination: {
        entity: 'CONTACT',
        identifier: contact.id,
        app: 'WHATSAPP_WEB',
      },
      content: {
        type: 'TEXT',
        payload: {
          text: message,
        },
      },
      metadata: {},
      timestamp: timestamp,
    };

    try {
      const result = await this.dialogService.create({
        threadId: threadId,
        content: data.content,
        sender: data.sender,
        destination: data.destination,
        metadata: data.metadata,
      });
      return result;
    } catch (error) {
      this.logger.error('Erro ao criar dialog:', error);
      throw error;
    }
  }
  async createErrorDialog({
    contact,
    message,
    timestamp,
    threadId,
    sender,
    error,
  }: {
    contact: Contact;
    message: string;
    timestamp: string;
    threadId: string;
    sender: WebhookRequest['sender'];
    error: string;
  }): Promise<Dialog> {
    const data: Omit<WebhookRequest, 'session_id'> = {
      sender: sender,
      destination: {
        entity: 'CONTACT',
        identifier: contact.id,
        app: 'WHATSAPP_WEB',
      },
      content: {
        type: 'TEXT',
        payload: {
          text: `Erro ao enviar mensagem: ${message}`,
        },
      },
      metadata: {
        status: 'ERROR',
        error: error,
      },
      timestamp: timestamp,
    };

    try {
      const result = await this.dialogService.create({
        threadId: threadId,
        content: data.content,
        sender: data.sender,
        destination: data.destination,
        metadata: data.metadata,
      });
      return result;
    } catch (error) {
      this.logger.error('Erro ao criar dialog:', error);
      throw error;
    }
  }

  async downloadAudio(
    userToken: string,
    downloadData: DownloadMediaRequest,
  ): Promise<WuzapiResponse<DownloadMediaResponse>> {
    this.logger.log('Baixando áudio de mensagem');

    this.wuzapiApiService.setAuthToken(userToken);

    try {
      const response = await this.wuzapiApiService.post<
        WuzapiResponse<DownloadMediaResponse>
      >('/chat/downloadaudio', downloadData);
      this.logger.log('Áudio baixado com sucesso');
      return response;
    } finally {
      this.wuzapiApiService.clearAuthToken();
    }
  }
}
