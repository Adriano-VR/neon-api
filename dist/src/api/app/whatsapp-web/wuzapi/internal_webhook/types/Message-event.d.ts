import { InternalWebhookEvent } from "./type";
export interface WebhookMessageEvent extends InternalWebhookEvent {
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
    DeviceSentMeta: DeviceSentMeta;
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
export interface DeviceSentMeta {
    DestinationJID: string;
    Phash: string;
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
    conversation: string;
    messageContextInfo: MessageContextInfo;
    extendedTextMessage?: ExtendedTextMessage;
    audioMessage?: AudioMessage;
    videoMessage?: VideoMessage;
    imageMessage?: ImageMessage;
    documentMessage?: DocumentMessage;
    locationMessage?: LocationMessage;
    contactMessage?: ContactMessage;
    interactiveMessage?: InteractiveMessage;
}
export interface ExtendedTextMessage {
    text: string;
}
export interface AudioMessage {
    fileLength: number;
    fileSHA256: string;
    fileEncSHA256: string;
    mimetype: string;
    mediaKey: string;
    URL: string;
    seconds: number;
    mediaKeyTimestamp: number;
    directPath: string;
    streamingSidecar: string;
    waveform: string;
    PTT: boolean;
}
export interface VideoMessage {
    fileLength: number;
    fileSHA256: string;
    fileEncSHA256: string;
    mimetype: string;
    mediaKey: string;
    URL: string;
    seconds: number;
    mediaKeyTimestamp: number;
    directPath: string;
    streamingSidecar: string;
    width: number;
    height: number;
    gifPlayback?: boolean;
}
export interface ImageMessage {
    fileLength: number;
    fileSHA256: string;
    fileEncSHA256: string;
    mimetype: string;
    mediaKey: string;
    URL: string;
    mediaKeyTimestamp: number;
    directPath: string;
    width: number;
    height: number;
    jpegThumbnail?: string;
}
export interface DocumentMessage {
    fileLength: number;
    fileSHA256: string;
    fileEncSHA256: string;
    mimetype: string;
    mediaKey: string;
    URL: string;
    mediaKeyTimestamp: number;
    directPath: string;
    fileName: string;
    title?: string;
    pageCount?: number;
    jpegThumbnail?: string;
}
export interface LocationMessage {
    degreesLatitude: number;
    degreesLongitude: number;
    JPEGThumbnail?: string;
    name?: string;
    address?: string;
    comment?: string;
}
export interface ContactMessage {
    vcard: string;
    displayName: string;
    contactJid?: string;
}
export interface InteractiveMessage {
    InteractiveMessage: {
        NativeFlowMessage: {
            buttons: InteractiveButton[];
        };
    };
}
export interface InteractiveButton {
    name: string;
    buttonParamsJSON: string;
}
export interface PaymentInfo {
    currency: string;
    reference_id: string;
    additional_note?: string;
    payment_settings: PaymentSetting[];
    order: PaymentOrder;
    total_amount: PaymentAmount;
    type: string;
    referral?: string;
}
export interface PaymentSetting {
    type: string;
    pix_static_code?: {
        key_type: string;
        merchant_name: string;
        key: string;
    };
    cards?: {
        enabled: boolean;
    };
}
export interface PaymentOrder {
    items: PaymentItem[];
    order_type: string;
    status: string;
    subtotal: PaymentAmount;
}
export interface PaymentItem {
    retailer_id: string;
    quantity: number;
    amount: PaymentAmount;
    name: string;
}
export interface PaymentAmount {
    value: number;
    offset: number;
}
export interface MessageContextInfo {
    deviceListMetadata: DeviceListMetadata;
    deviceListMetadataVersion: number;
    messageSecret: string;
}
export interface DeviceListMetadata {
    senderKeyHash: string;
    senderTimestamp: number;
}
export interface RawMessage {
    deviceSentMessage: DeviceSentMessage;
    messageContextInfo: MessageContextInfo3;
}
export interface DeviceSentMessage {
    destinationJID: string;
    message: Message2;
}
export interface Message2 {
    conversation: string;
    messageContextInfo: MessageContextInfo2;
}
export interface MessageContextInfo2 {
    deviceListMetadata: DeviceListMetadata2;
    deviceListMetadataVersion: number;
    messageSecret: string;
}
export interface DeviceListMetadata2 {
    senderKeyHash: string;
    senderTimestamp: number;
}
export interface MessageContextInfo3 {
    deviceListMetadata: DeviceListMetadata3;
    deviceListMetadataVersion: number;
    messageSecret: string;
}
export interface DeviceListMetadata3 {
    senderKeyHash: string;
    senderTimestamp: number;
}
