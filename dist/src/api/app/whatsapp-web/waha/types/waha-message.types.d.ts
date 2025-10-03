export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'location' | 'CONTACT' | 'sticker';
export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ' | 'ERROR' | 'PENDING';
export interface MessageOptions {
    replyTo?: string;
    mentions?: string[];
    quotedMessage?: string;
    linkPreview?: boolean;
    sendSeen?: boolean;
    typing?: boolean;
}
export interface MediaFile {
    data: string;
    filename?: string;
    mimetype?: string;
    size?: number;
}
export interface LocationData {
    latitude: number;
    longitude: number;
    description?: string;
    name?: string;
}
export interface ContactData {
    name: string;
    number: string;
    organization?: string;
}
export interface SendTextMessageRequest {
    sessionId: string;
    to: string;
    text: string;
    options?: MessageOptions;
}
export interface SendMediaMessageRequest {
    sessionId: string;
    to: string;
    media: MediaFile;
    caption?: string;
    options?: MessageOptions;
}
export interface SendLocationMessageRequest {
    sessionId: string;
    to: string;
    location: LocationData;
    options?: MessageOptions;
}
export interface SendContactMessageRequest {
    sessionId: string;
    to: string;
    contact: ContactData;
    options?: MessageOptions;
}
export interface MessageResponse {
    id: string;
    timestamp: string;
    status: MessageStatus;
    error?: {
        message: string;
        code: string;
    };
    metadata?: {
        fromMe: boolean;
        chatId: string;
        participant?: string;
    };
}
export interface WahaMessage {
    id: string;
    from: string;
    to: string;
    type: MessageType;
    timestamp: string;
    status: MessageStatus;
    content: {
        text?: string;
        media?: MediaFile;
        location?: LocationData;
        contact?: ContactData;
    };
    metadata: {
        fromMe: boolean;
        chatId: string;
        participant?: string;
        quotedMessage?: string;
        mentions?: string[];
    };
}
export interface MessageQueryOptions {
    limit?: number;
    offset?: number;
    before?: string;
    after?: string;
    fromMe?: boolean;
    type?: MessageType;
}
export interface GetMessagesResponse {
    messages: WahaMessage[];
    hasMore: boolean;
    total: number;
}
