/**
 * 🎯 Interfaces TypeScript para WuzAPI
 * 
 * Baseadas na documentação OpenAPI do WuzAPI v3.0.0
 */

import { WebhookRequest } from "src/types/webhook-request";

// ===== TIPOS BASE =====

export interface WuzapiResponse<T = any> {
    code: number;
    data: T;
    success: boolean;
    error?: string;
    details?: string;
}

// ===== ADMIN TYPES =====

export interface CreateUserRequest {
    name: string;
    token: string;
    webhook?: string;
    events?: string;
    proxyConfig?: {
        enabled: boolean;
        proxyURL: string;
    };
    s3Config?: {
        enabled: boolean;
        endpoint: string;
        region: string;
        bucket: string;
        accessKey: string;
        secretKey: string;
        pathStyle: boolean;
        publicURL: string;
        mediaDelivery: string;
        retentionDays: number;
    };
}

export interface User {
    id: string;
    name: string;
    token: string;
    webhook: string;
    events: string;
    proxy_config: {
        enabled: boolean;
        proxy_url: string;
    };
    s3_config: {
        enabled: boolean;
        endpoint: string;
        region: string;
        bucket: string;
        access_key: string;
        path_style: boolean;
        public_url: string;
        media_delivery: string;
        retention_days: number;
    };
}

export interface UserListResponse {
    connected: boolean;
    events: string;
    expiration: number;
    id: string;
    jid: string;
    loggedIn: boolean;
    name: string;
    proxy_url: string;
    qrcode: string;
    token: string;
    webhook: string;
}

// ===== SESSION TYPES =====

export interface ConnectRequest {
    Subscribe?: string[];
    Immediate?: boolean;
}

export interface ConnectResponse {
    details: string;
    events: string;
    jid: string;
    webhook: string;
}


export interface SessionStatusResponse {
    connected: boolean;
    events: string;
    id: string;
    jid: string;
    loggedIn: boolean;
    name: string;
    proxy_config: { enabled: boolean; proxy_url: string };
    proxy_url: string;
    qrcode: string;
    s3_config: { access_key: string; bucket: string; enabled: boolean; endpoint: string; media_delivery: string; path_style: boolean; public_url: string; region: string; retention_days: number };
    token: string;
    webhook: string;
}


export interface PairphoneRequest {
    Phone: string;
}

export interface PairphoneResponse {
    LinkingCode: string;
}

export interface QrCodeResponse {
    QRCode: string;
}

export interface ProxyConfigRequest {
    proxy_url: string;
    enable: boolean;
}

export interface S3ConfigRequest {
    enabled: boolean;
    endpoint?: string;
    region?: string;
    bucket?: string;
    access_key?: string;
    secret_key?: string;
    path_style?: boolean;
    public_url?: string;
    media_delivery?: 'base64' | 's3' | 'both';
    retention_days?: number;
}

export interface S3ConfigResponse {
    enabled: boolean;
    endpoint: string;
    region: string;
    bucket: string;
    access_key: string;
    path_style: boolean;
    public_url: string;
    media_delivery: string;
    retention_days: number;
}

// ===== WEBHOOK TYPES =====

export interface WebhookResponse {
    subscribe: string[];
    webhook: string;
}

export interface WebhookSetRequest {
    webhook: string;
    events: string[];
}

export interface WebhookUpdateRequest {
    webhook?: string;
    events?: string[];
    Active?: boolean;
}

// ===== USER TYPES =====

export interface CheckUserRequest {
    Phone: string[];
}

export interface UserInfoResponse {
    Users: Record<string, {
        Devices: string[];
        PictureID: string;
        Status: string;
        VerifiedName: string | null;
    }>;
}

export interface CheckUserResponse {
    Users: Array<{
        IsInWhatsapp: boolean;
        JID: string;
        Query: string;
        VerifiedName: string;
    }>;
}

export interface UserPresenceRequest {
    type: 'available' | 'unavailable';
}

export interface CheckAvatarRequest {
    Phone: string;
    Preview: boolean;
}

export interface AvatarResponse {
    code: number;
    data: {
        direct_path: string;
        hash: string;
        id: string;
        type: string;
        url: string;
    };
    success: boolean;
}




export interface ContactsResponse {
    [jid: string]: {
        BusinessName: string;
        FirstName: string;
        Found: boolean;
        FullName: string;
        PushName: string;
    };
}

// ===== CHAT TYPES =====

export interface MessageTextRequest {
    Phone: string;
    Body: string;
    Id?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };

    contact: any;
    threadId: string;
    sender: WebhookRequest['sender'];
}

export interface MessageImageRequest {
    Phone: string;
    Image: string;
    Caption?: string;
    Id?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageAudioRequest {
    Phone: string;
    Audio: string;
    Id?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageVideoRequest {
    Phone: string;
    Video: string;
    Caption?: string;
    Id?: string;
    JpegThumbnail?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageDocumentRequest {
    Phone: string;
    Document: string;
    FileName: string;
    Id?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageStickerRequest {
    Phone: string;
    Sticker: string;
    Id?: string;
    PngThumbnail?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageLocationRequest {
    Phone: string;
    Name?: string;
    Id?: string;
    Latitude: number;
    Longitude: number;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageContactRequest {
    Phone: string;
    Name: string;
    Vcard: string;
    Id?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageTemplateRequest {
    Phone: string;
    Content: string;
    Footer?: string;
    Buttons?: Array<{
        DisplayText: string;
        Type: 'quickreply' | 'url' | 'call';
        Url?: string;
        PhoneNumber?: string;
    }>;
    Id?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageButtonsRequest {
    Phone: string;
    Body: string;
    Id?: string;
    ContextInfo?: {
        StanzaId: string;
        Participant: string;
    };
}

export interface MessageListRequest {
    Phone: string;
    ButtonText: string;
    Desc: string;
    TopText: string;
    FooterText?: string;
    List: Array<{
        title: string;
        desc: string;
        RowId: string;
    }>;
}

export interface MessagePollRequest {
    Group: string;
    Header: string;
    Options: string[];
    Id?: string;
}

export interface MessageResponse {
    Details: string;
    Id: string;
    Timestamp: string;
}

export interface DeleteMessageRequest {
    Id: string;
}

export interface MarkReadRequest {
    Id: string[];
    Chat: string;
    Sender?: string;
}

export interface ReactionRequest {
    Phone: string;
    Body: string;
    Id: string;
}

export interface DownloadMediaRequest {
    Url: string;
    DirectPath?: string;
    MediaKey: string;
    Mimetype: string;
    FileEncSHA256?: string;
    FileSHA256: string;
    FileLength: number;
}

export interface DownloadMediaResponse {
    Data: string;
    Mimetype: string;
}

export interface ChatPresenceRequest {
    Phone: string;
    State: 'composing' | 'paused';
    Media?: 'audio';
}

// ===== GROUP TYPES =====

export interface CreateGroupRequest {
    Name: string;
    Participants: string[];
}

export interface GroupInfo {
    AnnounceVersionID: string;
    DisappearingTimer: number;
    GroupCreated: string;
    IsAnnounce: boolean;
    IsEphemeral: boolean;
    IsLocked: boolean;
    JID: string;
    Name: string;
    NameSetAt: string;
    NameSetBy: string;
    OwnerJID: string;
    ParticipantVersionID: string;
    Participants: Array<{
        IsAdmin: boolean;
        IsSuperAdmin: boolean;
        JID: string;
    }>;
    Topic?: string;
    TopicID?: string;
    TopicSetAt?: string;
    TopicSetBy?: string;
}

export interface CreateGroupResponse extends GroupInfo {
    GroupCreated: string;
}

export interface GroupLockedRequest {
    GroupJID: string;
    Locked: boolean;
}

export interface GroupEphemeralRequest {
    GroupJID: string;
    Duration: '24h' | '7d' | '90d' | 'off';
}

export interface GroupPhotoRequest {
    GroupJID: string;
    Image: string;
}

export interface GroupPhotoResponse {
    Details: string;
    PictureID: string;
}

export interface GroupLeaveRequest {
    GroupJID: string;
}

export interface GroupNameRequest {
    GroupJID: string;
    Name: string;
}

export interface GroupTopicRequest {
    GroupJID: string;
    Topic: string;
}

export interface GroupAnnounceRequest {
    GroupJID: string;
    Announce: boolean;
}

export interface GroupJoinRequest {
    Code: string;
}

export interface GroupInviteInfoRequest {
    Code: string;
}

export interface GroupInviteInfoResponse {
    InviteInfo: {
        GroupName: string;
        GroupJID: string;
    };
}

export interface GroupInviteLinkResponse {
    InviteLink: string;
}

export interface UpdateGroupParticipantsRequest {
    GroupJID: string;
    Action: 'add' | 'remove' | 'promote' | 'demote';
    Phone: string[];
}

export interface RemoveGroupPhotoRequest {
    GroupJID: string;
}

// ===== NEWSLETTER TYPES =====

export interface NewsletterListResponse {
    Newsletter: Array<{
        id: string;
        state: {
            type: string;
        };
        thread_metadata: {
            creation_time: string;
            description: {
                id: string;
                text: string;
                update_time: string;
            };
            invite: string;
            name: {
                id: string;
                text: string;
                update_time: string;
            };
            picture: {
                direct_path: string;
                id: string;
                type: string;
                url: string;
            };
            preview: {
                direct_path: string;
                id: string;
                type: string;
                url: string;
            };
            settings: {
                reaction_codes: {
                    value: string;
                };
            };
            subscribers_count: string;
            verification: string;
        };
        viewer_metadata: {
            mute: string;
            role: string;
        };
    }>;
}