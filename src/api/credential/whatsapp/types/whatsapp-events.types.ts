import { WebhookRequest } from 'src/types/webhook-request';
/**
 * Tipagens para eventos do WhatsApp Baileys
 * Seguindo os princípios SOLID e Clean Code
 *
 * Baseado no exemplo de data recebido:
 * {
 *   "messages": [{
 *     "key": {
 *       "remoteJid": "554891307805@s.whatsapp.net",
 *       "fromMe": false,
 *       "id": "23D8890377C06C4C6D"
 *     },
 *     "messageTimestamp": 1755284933,
 *     "pushName": "554891307805",
 *     "broadcast": false,
 *     "message": {
 *       "conversation": "ola",
 *       "messageContextInfo": {
 *         "deviceListMetadata": {
 *           "recipientKeyHash": "7ijIdBxrF7BvAg==",
 *           "recipientTimestamp": "1755284826"
 *         },
 *         "deviceListMetadataVersion": 2
 *       }
 *     },
 *     "verifiedBizName": "Mensageiro"
 *   }],
 *   "type": "notify"
 * }
 */

/**
 * Interface para a chave de identificação da mensagem
 */
export interface MessageKey {
  /** JID do destinatário/remetente */
  remoteJid: string;
  /** Indica se a mensagem foi enviada por mim */
  fromMe: boolean;
  /** ID único da mensagem */
  id: string;
}

/**
 * Interface para metadados do contexto da mensagem
 */
export interface DeviceListMetadata {
  /** Hash da chave do destinatário */
  recipientKeyHash: string;
  /** Timestamp do destinatário */
  recipientTimestamp: string;
}

/**
 * Interface para informações de contexto da mensagem
 */
export interface MessageContextInfo {
  /** Metadados da lista de dispositivos */
  deviceListMetadata: DeviceListMetadata;
  /** Versão dos metadados da lista de dispositivos */
  deviceListMetadataVersion: number;
}

/**
 * Interface para o conteúdo da mensagem
 * Aplicando o princípio da Responsabilidade Única (SRP)
 */
export interface MessageContent {
  /** Texto da conversa (mensagem de texto simples) */
  conversation?: string;
  /** Informações de contexto da mensagem */
  messageContextInfo?: MessageContextInfo;
  // Outros tipos de mensagem podem ser adicionados aqui:
  // imageMessage?: ImageMessage;
  // videoMessage?: VideoMessage;
  // audioMessage?: AudioMessage;
  // documentMessage?: DocumentMessage;
}

/**
 * Interface principal para uma mensagem do WhatsApp
 * Implementa o princípio da Interface Segregation (ISP)
 */
export interface WhatsAppMessage {
  /** Chave de identificação da mensagem */
  key: MessageKey;
  /** Timestamp da mensagem (Unix timestamp) */
  messageTimestamp: number;
  /** Nome de exibição do remetente */
  pushName?: string;
  /** Indica se é uma mensagem de broadcast */
  broadcast: boolean;
  /** Conteúdo da mensagem */
  message: MessageContent;
  /** Nome verificado do negócio (WhatsApp Business) */
  verifiedBizName?: string;
}

/**
 * Interface para o evento messages.upsert
 * Seguindo o princípio da Responsabilidade Única (SRP)
 */
export interface MessagesUpsertEvent {
  /** Array de mensagens */
  messages: WhatsAppMessage[];
  /** Tipo do evento */
  type: 'notify' | 'append' | 'prepend';
}

/**
 * Interface para dados de sessão do WhatsApp
 * Aplicando o princípio da Interface Segregation (ISP)
 */
export interface WhatsAppSessionData {
  /** ID da sessão */
  sessionId: string;
  /** Nome do evento */
  event: string;
  /** Dados do evento (JSON string) */
  data: string;
  /** Timestamp do evento */
  timestamp: string;
}

/**
 * Enum para tipos de eventos do WhatsApp
 * Seguindo o princípio Open/Closed (OCP)
 */
export enum WhatsAppEventType {
  MESSAGES_UPSERT = 'messages.upsert',
  CHATS_UPDATE = 'chats.update',
  CHATS_UPSERT = 'chats.upsert',
  CONTACTS_UPDATE = 'contacts.update',
  CONNECTION_UPDATE = 'connection.update',
  MESSAGING_HISTORY_SET = 'messaging-history.set',
  PRESENCE_UPDATE = 'presence.update',
}

/**
 * Type guard para verificar se é um evento messages.upsert
 * Implementando o princípio da Responsabilidade Única (SRP)
 */
export function isMessagesUpsertEvent(data: any): data is MessagesUpsertEvent {
  return (
    data &&
    Array.isArray(data.messages) &&
    typeof data.type === 'string' &&
    ['notify', 'append', 'prepend'].includes(data.type)
  );
}

/**
 * Type guard para verificar se é uma mensagem válida
 * Aplicando o princípio da Responsabilidade Única (SRP)
 */
export function isValidWhatsAppMessage(
  message: any,
): message is WhatsAppMessage {
  return (
    message &&
    message.key &&
    typeof message.key.remoteJid === 'string' &&
    typeof message.key.fromMe === 'boolean' &&
    typeof message.key.id === 'string' &&
    typeof message.messageTimestamp === 'number' &&
    message.message
  );
}

/**
 * Type guard para verificar se é uma mensagem válida do Baileys (incluindo messageStub)
 * Aplicando o princípio da Responsabilidade Única (SRP)
 */
export function isValidBaileysMessage(
  message: any,
): message is BaileysWebMessageInfo {
  return (
    message &&
    message.key &&
    typeof message.key.remoteJid === 'string' &&
    typeof message.key.fromMe === 'boolean' &&
    typeof message.key.id === 'string' &&
    (typeof message.messageTimestamp === 'number' ||
      (message.messageTimestamp &&
        typeof message.messageTimestamp.low === 'number'))
    // Não exige message porque messageStub não tem
  );
}

/**
 * Interface para Long timestamp do Baileys
 */
export interface BaileysLong {
  low: number;
  high: number;
  unsigned: boolean;
}

/**
 * Interface para ReportingTokenInfo do Baileys
 */
export interface BaileysReportingTokenInfo {
  reportingTag: Uint8Array;
}

/**
 * Interface para Message do Baileys
 */
export interface BaileysMessage {
  conversation?: string;
  // Outros tipos de mensagem podem ser adicionados conforme necessário
  imageMessage?: any;
  videoMessage?: any;
  audioMessage?: any;
  documentMessage?: any;
}

/**
 * Interface para MessageKey do Baileys
 */
export interface BaileysMessageKey {
  remoteJid: string;
  fromMe: boolean;
  id: string;
}

/**
 * Interface para WebMessageInfo completa do Baileys
 * Baseada na estrutura real que chega do WebSocket
 */
export interface BaileysWebMessageInfo {
  messageStubParameters?: any[];
  labels?: any[];
  userReceipt?: any[];
  reactions?: any[];
  pollUpdates?: any[];
  eventResponses?: any[];
  statusMentions?: any[];
  messageAddOns?: any[];
  statusMentionSources?: any[];
  supportAiCitations?: any[];
  key: BaileysMessageKey;
  message?: BaileysMessage; // Opcional porque messageStub não tem message
  messageTimestamp: number | BaileysLong; // Pode ser number simples ou BaileysLong
  reportingTokenInfo?: BaileysReportingTokenInfo;
  isMentionedInStatus?: boolean;

  // Campos adicionais para messageStub e outras situações
  pushName?: string;
  broadcast?: boolean;
  verifiedBizName?: string;
  messageStubType?: number;
}

/**
 * Interface para dados completos do evento do WebSocket
 */
export interface BaileysWebSocketEvent {
  messages: BaileysWebMessageInfo[];
  type: 'notify' | 'append' | 'prepend';
  requestId?: string;
}

/**
 * Utilitários para formatação de dados do Baileys
 * Seguindo os princípios SOLID e Clean Code
 */
export class BaileysDataFormatter {
  /**
   * Converte timestamp Long do Baileys para timestamp Unix
   * Aplicando o princípio da Responsabilidade Única (SRP)
   */
  static convertBaileysTimestamp(timestamp: number | BaileysLong): number {
    if (typeof timestamp === 'number') {
      return timestamp;
    }
    return timestamp.low;
  }

  /**
   * Extrai o número de telefone do remoteJid
   * Aplicando o princípio da Responsabilidade Única (SRP)
   */
  static extractPhoneNumber(remoteJid: string): string {
    return remoteJid.replace('@s.whatsapp.net', '').replace('@c.us', '');
  }

  /**
   * Determina o tipo de conteúdo da mensagem
   * Aplicando o princípio da Responsabilidade Única (SRP)
   */
  static getContentType(
    messageInfo: BaileysWebMessageInfo,
  ): 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE' {
    // Se é um messageStub, é considerado texto (mensagem de sistema)
    if (messageInfo.messageStubType !== undefined) {
      return 'TEXT';
    }

    if (!messageInfo.message) {
      return 'TEXT';
    }

    if (messageInfo.message.conversation) {
      return 'TEXT';
    }
    if (messageInfo.message.imageMessage) {
      return 'IMAGE';
    }
    if (messageInfo.message.videoMessage) {
      return 'VIDEO';
    }
    if (messageInfo.message.audioMessage) {
      return 'AUDIO';
    }
    if (messageInfo.message.documentMessage) {
      return 'FILE';
    }

    return 'TEXT';
  }

  /**
   * Extrai o conteúdo de texto da mensagem
   * Aplicando o princípio da Responsabilidade Única (SRP)
   */
  static extractTextContent(messageInfo: BaileysWebMessageInfo): string {
    // Se é um messageStub, cria uma descrição baseada no tipo

    console.log('messageInfo', messageInfo);
    console.log('messageInfo.messageStubType', messageInfo.messageStubType);
    if (
      typeof messageInfo.messageStubType === 'number' &&
      !Number.isNaN(messageInfo.messageStubType)
    ) {
      console.log('É um messageStub', messageInfo.messageStubType);
      const stubParams = messageInfo.messageStubParameters || [];
      return `[Sistema] Tipo: ${messageInfo.messageStubType}, Parâmetros: ${stubParams.join(', ')}`;
    }

    if (!messageInfo.message) {
      return '[Mensagem sem conteúdo]';
    }

    return messageInfo.message.conversation || '[Mensagem não textual]';
  }

  /**
   * Formata uma mensagem do Baileys para o formato WebhookRequest
   * Aplicando o princípio da Interface Segregation (ISP)
   */
  static formatToWebhookRequest(
    messageInfo: BaileysWebMessageInfo,
    sessionId: string,
  ): WebhookRequest {
    const phoneNumber = this.extractPhoneNumber(messageInfo.key.remoteJid);
    const timestamp = this.convertBaileysTimestamp(
      messageInfo.messageTimestamp,
    );
    const contentType = this.getContentType(messageInfo);
    const textContent = this.extractTextContent(messageInfo);
    const isMe = messageInfo.key.fromMe;

    // 🔧 CORREÇÃO: Para mensagens fromMe, inverter sender/destination
    // fromMe: false (recebida) -> sender: contato, destination: agente
    // fromMe: true (enviada) -> sender: contato, destination: contato (mesmo número)
    const sender = isMe
      ? {
          entity: 'CONTACT' as const,
          identifier: phoneNumber,
          app: 'WHATSAPP_WEB' as const,
        }
      : {
          entity: 'CONTACT' as const,
          identifier: phoneNumber,
          app: 'WHATSAPP_WEB' as const,
        };

    const destination = isMe
      ? {
          entity: 'CONTACT' as const,
          identifier: phoneNumber,
          app: 'WHATSAPP_WEB' as const,
        }
      : {
          entity: 'AGENT' as const,
          identifier: sessionId,
          app: 'WHATSAPP_WEB' as const,
        };

    const dataToReturn = {
      session_id: sessionId,
      sender,
      destination,
      content: {
        type: contentType,
        payload: {
          text: textContent,
        },
      },
      metadata: {
        messageId: messageInfo.key.id,
        fromMe: messageInfo.key.fromMe,
        remoteJid: messageInfo.key.remoteJid,
        isMentionedInStatus: messageInfo.isMentionedInStatus || false,
        originalTimestamp: messageInfo.messageTimestamp,
        pushName: messageInfo.pushName,
        messageStubType: messageInfo.messageStubType,
        messageStubParameters: messageInfo.messageStubParameters,
        verifiedBizName: messageInfo.verifiedBizName,
      },
      timestamp: new Date(timestamp * 1000).toISOString(),
    };

    console.log('dataToReturn', dataToReturn);

    return dataToReturn as WebhookRequest;
  }

  /**
   * Processa múltiplas mensagens de um evento do WebSocket
   * Aplicando o princípio da Responsabilidade Única (SRP)
   */
  static processWebSocketEvent(
    event: BaileysWebSocketEvent,
    sessionId: string,
  ): WebhookRequest[] {
    return event.messages.map((message) =>
      this.formatToWebhookRequest(message, sessionId),
    );
  }

  /**
   * Processa apenas a última mensagem de um evento do WebSocket
   * Retorna a mensagem mais recente baseada no timestamp
   * Aplicando o princípio da Responsabilidade Única (SRP)
   */
  static processLastMessage(
    event: BaileysWebSocketEvent,
    sessionId: string,
  ): WebhookRequest | null {
    if (!event.messages || event.messages.length === 0) {
      return null;
    }

    // Filtrar apenas mensagens válidas
    const validMessages = event.messages.filter(isValidBaileysMessage);

    console.log('validMessages', validMessages);
    if (validMessages.length === 0) {
      return null;
    }

    // Se há apenas uma mensagem válida, retorna ela
    if (validMessages.length === 1) {
      console.log('Somente uma mensagem válida');
      return this.formatToWebhookRequest(validMessages[0], sessionId);
    }

    // Encontra a mensagem mais recente baseada no timestamp
    const latestMessage = validMessages.reduce((latest, current) => {
      const latestTimestamp = this.convertBaileysTimestamp(
        latest.messageTimestamp,
      );
      const currentTimestamp = this.convertBaileysTimestamp(
        current.messageTimestamp,
      );
      return currentTimestamp > latestTimestamp ? current : latest;
    });

    return this.formatToWebhookRequest(latestMessage, sessionId);
  }
}

/**
 * Type guard para verificar se é um evento válido do WebSocket
 * Implementando o princípio da Responsabilidade Única (SRP)
 */
export function isValidBaileysWebSocketEvent(
  data: any,
): data is BaileysWebSocketEvent {
  return (
    data &&
    Array.isArray(data.messages) &&
    typeof data.type === 'string' &&
    ['notify', 'append', 'prepend'].includes(data.type)
  );
}
