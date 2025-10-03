export type WebhookEventType = 'messages' | 'connection' | 'contacts' | 'chats' | 'groups' | 'status' | 'presence';
export interface WahaWebhookEvent {
    sessionId: string;
    event: WebhookEventType;
    data: any;
    timestamp: string;
}
export interface WebhookConfig {
    url: string;
    events: WebhookEventType[];
    headers?: Record<string, string>;
    timeout?: number;
}
export interface SetWebhookRequest {
    sessionId: string;
    webhook: WebhookConfig;
}
export interface SetWebhookResponse {
    success: boolean;
    message: string;
    webhook?: WebhookConfig;
}
export interface MessageWebhookEvent extends WahaWebhookEvent {
    event: 'messages';
    data: {
        messages: WahaMessage[];
    };
}
export interface ConnectionWebhookEvent extends WahaWebhookEvent {
    event: 'connection';
    data: {
        status: SessionStatus;
        qrCode?: string;
        error?: {
            message: string;
            code: string;
        };
    };
}
export interface ContactWebhookEvent extends WahaWebhookEvent {
    event: 'contacts';
    data: {
        contacts: Contact[];
        action: 'create' | 'update' | 'delete';
    };
}
export interface ChatWebhookEvent extends WahaWebhookEvent {
    event: 'chats';
    data: {
        chats: Chat[];
        action: 'create' | 'update' | 'delete';
    };
}
export interface GroupWebhookEvent extends WahaWebhookEvent {
    event: 'groups';
    data: {
        groups: Group[];
        action: 'create' | 'update' | 'delete' | 'add_participant' | 'remove_participant';
    };
}
export interface StatusWebhookEvent extends WahaWebhookEvent {
    event: 'status';
    data: {
        statuses: Status[];
        action: 'create' | 'update' | 'delete';
    };
}
export interface PresenceWebhookEvent extends WahaWebhookEvent {
    event: 'presence';
    data: {
        chatId: string;
        participant?: string;
        presence: 'available' | 'unavailable' | 'composing' | 'recording' | 'paused';
    };
}
export interface Contact {
    id: string;
    name?: string;
    number: string;
    pushName?: string;
    businessProfile?: {
        description?: string;
        email?: string;
        website?: string[];
    };
    profilePicture?: string;
    isGroup?: boolean;
    isWAContact?: boolean;
}
export interface Chat {
    id: string;
    name?: string;
    isGroup: boolean;
    isReadOnly: boolean;
    participants?: string[];
    unreadCount: number;
    lastMessage?: WahaMessage;
    pinned?: boolean;
    archived?: boolean;
}
export interface Group {
    id: string;
    name: string;
    description?: string;
    participants: string[];
    admins: string[];
    inviteCode?: string;
    isReadOnly: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface Status {
    id: string;
    from: string;
    type: 'text' | 'image' | 'video' | 'audio';
    content: any;
    timestamp: string;
    status: 'SENT' | 'DELIVERED' | 'READ';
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
export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'location' | 'CONTACT' | 'sticker';
export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ' | 'ERROR' | 'PENDING';
export type SessionStatus = 'CONNECTED' | 'DISCONNECTED' | 'QR_CODE' | 'ERROR' | 'STARTING' | 'STOPPING';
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
