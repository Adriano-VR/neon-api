import { InternalWebhookEvent } from "./type";
export interface WebhookMessageMediaEvent extends InternalWebhookEvent {
    event: Event;
}
export interface Event {
    Info: Info;
    IsBotInvoke: boolean;
    IsDocumentWithCaption: boolean;
    IsEdit: boolean;
    IsEphemeral: boolean;
    IsLottieSticker: boolean;
    IsViewOnce: boolean;
    IsViewOnceV2: boolean;
    IsViewOnceV2Extension: boolean;
    Message: Message;
    NewsletterMeta: any;
    RawMessage: RawMessage;
    RetryCount: number;
    SourceWebMsg: any;
    UnavailableRequestID: string;
}
export interface Info {
    AddressingMode: string;
    BroadcastListOwner: string;
    Category: string;
    Chat: string;
    DeviceSentMeta: any;
    Edit: string;
    ID: string;
    IsFromMe: boolean;
    IsGroup: boolean;
    MediaType: string;
    MsgBotInfo: MsgBotInfo;
    MsgMetaInfo: MsgMetaInfo;
    Multicast: boolean;
    PushName: string;
    RecipientAlt: string;
    Sender: string;
    SenderAlt: string;
    ServerID: number;
    Timestamp: string;
    Type: string;
    VerifiedName: any;
}
export interface MsgBotInfo {
    EditSenderTimestampMS: string;
    EditTargetID: string;
    EditType: string;
}
export interface MsgMetaInfo {
    DeprecatedLIDSession: any;
    TargetChat: string;
    TargetID: string;
    TargetSender: string;
    ThreadMessageID: string;
    ThreadMessageSenderJID: string;
}
export interface Message {
    messageContextInfo: MessageContextInfo;
    stickerMessage: StickerMessage;
}
export interface MessageContextInfo {
    deviceListMetadata: DeviceListMetadata;
    deviceListMetadataVersion: number;
    messageSecret: string;
}
export interface DeviceListMetadata {
    recipientKeyHash: string;
    recipientTimestamp: number;
    senderKeyHash: string;
    senderTimestamp: number;
}
export interface StickerMessage {
    URL: string;
    directPath: string;
    fileEncSHA256: string;
    fileLength: number;
    fileSHA256: string;
    firstFrameLength: number;
    firstFrameSidecar: string;
    isAiSticker: boolean;
    isAnimated: boolean;
    isAvatar: boolean;
    isLottie: boolean;
    mediaKey: string;
    mediaKeyTimestamp: number;
    mimetype: string;
    stickerSentTS: number;
}
export interface RawMessage {
    messageContextInfo: MessageContextInfo2;
    stickerMessage: StickerMessage2;
}
export interface MessageContextInfo2 {
    deviceListMetadata: DeviceListMetadata2;
    deviceListMetadataVersion: number;
    messageSecret: string;
}
export interface DeviceListMetadata2 {
    recipientKeyHash: string;
    recipientTimestamp: number;
    senderKeyHash: string;
    senderTimestamp: number;
}
export interface StickerMessage2 {
    URL: string;
    directPath: string;
    fileEncSHA256: string;
    fileLength: number;
    fileSHA256: string;
    firstFrameLength: number;
    firstFrameSidecar: string;
    isAiSticker: boolean;
    isAnimated: boolean;
    isAvatar: boolean;
    isLottie: boolean;
    mediaKey: string;
    mediaKeyTimestamp: number;
    mimetype: string;
    stickerSentTS: number;
}
