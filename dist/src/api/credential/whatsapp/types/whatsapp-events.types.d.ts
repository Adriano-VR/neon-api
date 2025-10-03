import { WebhookRequest } from 'src/types/webhook-request';
export interface MessageKey {
    remoteJid: string;
    fromMe: boolean;
    id: string;
}
export interface DeviceListMetadata {
    recipientKeyHash: string;
    recipientTimestamp: string;
}
export interface MessageContextInfo {
    deviceListMetadata: DeviceListMetadata;
    deviceListMetadataVersion: number;
}
export interface MessageContent {
    conversation?: string;
    messageContextInfo?: MessageContextInfo;
}
export interface WhatsAppMessage {
    key: MessageKey;
    messageTimestamp: number;
    pushName?: string;
    broadcast: boolean;
    message: MessageContent;
    verifiedBizName?: string;
}
export interface MessagesUpsertEvent {
    messages: WhatsAppMessage[];
    type: 'notify' | 'append' | 'prepend';
}
export interface WhatsAppSessionData {
    sessionId: string;
    event: string;
    data: string;
    timestamp: string;
}
export declare enum WhatsAppEventType {
    MESSAGES_UPSERT = "messages.upsert",
    CHATS_UPDATE = "chats.update",
    CHATS_UPSERT = "chats.upsert",
    CONTACTS_UPDATE = "contacts.update",
    CONNECTION_UPDATE = "connection.update",
    MESSAGING_HISTORY_SET = "messaging-history.set",
    PRESENCE_UPDATE = "presence.update"
}
export declare function isMessagesUpsertEvent(data: any): data is MessagesUpsertEvent;
export declare function isValidWhatsAppMessage(message: any): message is WhatsAppMessage;
export declare function isValidBaileysMessage(message: any): message is BaileysWebMessageInfo;
export interface BaileysLong {
    low: number;
    high: number;
    unsigned: boolean;
}
export interface BaileysReportingTokenInfo {
    reportingTag: Uint8Array;
}
export interface BaileysMessage {
    conversation?: string;
    imageMessage?: any;
    videoMessage?: any;
    audioMessage?: any;
    documentMessage?: any;
}
export interface BaileysMessageKey {
    remoteJid: string;
    fromMe: boolean;
    id: string;
}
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
    message?: BaileysMessage;
    messageTimestamp: number | BaileysLong;
    reportingTokenInfo?: BaileysReportingTokenInfo;
    isMentionedInStatus?: boolean;
    pushName?: string;
    broadcast?: boolean;
    verifiedBizName?: string;
    messageStubType?: number;
}
export interface BaileysWebSocketEvent {
    messages: BaileysWebMessageInfo[];
    type: 'notify' | 'append' | 'prepend';
    requestId?: string;
}
export declare class BaileysDataFormatter {
    static convertBaileysTimestamp(timestamp: number | BaileysLong): number;
    static extractPhoneNumber(remoteJid: string): string;
    static getContentType(messageInfo: BaileysWebMessageInfo): 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE';
    static extractTextContent(messageInfo: BaileysWebMessageInfo): string;
    static formatToWebhookRequest(messageInfo: BaileysWebMessageInfo, sessionId: string): WebhookRequest;
    static processWebSocketEvent(event: BaileysWebSocketEvent, sessionId: string): WebhookRequest[];
    static processLastMessage(event: BaileysWebSocketEvent, sessionId: string): WebhookRequest | null;
}
export declare function isValidBaileysWebSocketEvent(data: any): data is BaileysWebSocketEvent;
