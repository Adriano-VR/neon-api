import { InternalWebhookEvent } from "./type"


export interface WebhookMessageMediaEvent extends InternalWebhookEvent {
    event: Event

}

export interface Event {
    Info: Info
    IsBotInvoke: boolean
    IsDocumentWithCaption: boolean
    IsEdit: boolean
    IsEphemeral: boolean
    IsLottieSticker: boolean
    IsViewOnce: boolean
    IsViewOnceV2: boolean
    IsViewOnceV2Extension: boolean
    Message: Message
    NewsletterMeta: any
    RawMessage: RawMessage
    RetryCount: number
    SourceWebMsg: any
    UnavailableRequestID: string
}

export interface Info {
    AddressingMode: string
    BroadcastListOwner: string
    Category: string
    Chat: string
    DeviceSentMeta: any
    Edit: string
    ID: string
    IsFromMe: boolean
    IsGroup: boolean
    MediaType: string
    MsgBotInfo: MsgBotInfo
    MsgMetaInfo: MsgMetaInfo
    Multicast: boolean
    PushName: string
    RecipientAlt: string
    Sender: string
    SenderAlt: string
    ServerID: number
    Timestamp: string
    Type: string
    VerifiedName: any
}

export interface MsgBotInfo {
    EditSenderTimestampMS: string
    EditTargetID: string
    EditType: string
}

export interface MsgMetaInfo {
    DeprecatedLIDSession: any
    TargetChat: string
    TargetID: string
    TargetSender: string
    ThreadMessageID: string
    ThreadMessageSenderJID: string
}

export interface Message {
    messageContextInfo: MessageContextInfo
    stickerMessage: StickerMessage
}

export interface MessageContextInfo {
    deviceListMetadata: DeviceListMetadata
    deviceListMetadataVersion: number
    messageSecret: string
}

export interface DeviceListMetadata {
    recipientKeyHash: string
    recipientTimestamp: number
    senderKeyHash: string
    senderTimestamp: number
}

export interface StickerMessage {
    URL: string
    directPath: string
    fileEncSHA256: string
    fileLength: number
    fileSHA256: string
    firstFrameLength: number
    firstFrameSidecar: string
    isAiSticker: boolean
    isAnimated: boolean
    isAvatar: boolean
    isLottie: boolean
    mediaKey: string
    mediaKeyTimestamp: number
    mimetype: string
    stickerSentTS: number
}

export interface RawMessage {
    messageContextInfo: MessageContextInfo2
    stickerMessage: StickerMessage2
}

export interface MessageContextInfo2 {
    deviceListMetadata: DeviceListMetadata2
    deviceListMetadataVersion: number
    messageSecret: string
}

export interface DeviceListMetadata2 {
    recipientKeyHash: string
    recipientTimestamp: number
    senderKeyHash: string
    senderTimestamp: number
}

export interface StickerMessage2 {
    URL: string
    directPath: string
    fileEncSHA256: string
    fileLength: number
    fileSHA256: string
    firstFrameLength: number
    firstFrameSidecar: string
    isAiSticker: boolean
    isAnimated: boolean
    isAvatar: boolean
    isLottie: boolean
    mediaKey: string
    mediaKeyTimestamp: number
    mimetype: string
    stickerSentTS: number
}



const messageMediaEvent = {
    "event": {
        "Info": {
            "AddressingMode": "",
            "BroadcastListOwner": "",
            "Category": "",
            "Chat": "557481313847@s.whatsapp.net",
            "DeviceSentMeta": null,
            "Edit": "",
            "ID": "AC5FD2FB850990E5CBE9E6789F96BB71",
            "IsFromMe": false,
            "IsGroup": false,
            "MediaType": "sticker",
            "MsgBotInfo": {
                "EditSenderTimestampMS": "0001-01-01T00:00:00Z",
                "EditTargetID": "",
                "EditType": ""
            },
            "MsgMetaInfo": {
                "DeprecatedLIDSession": null,
                "TargetChat": "",
                "TargetID": "",
                "TargetSender": "",
                "ThreadMessageID": "",
                "ThreadMessageSenderJID": ""
            },
            "Multicast": false,
            "PushName": "Thiago Gois",
            "RecipientAlt": "",
            "Sender": "557481313847@s.whatsapp.net",
            "SenderAlt": "157586796097612@lid",
            "ServerID": 0,
            "Timestamp": "2025-09-15T10:27:21-03:00",
            "Type": "media",
            "VerifiedName": null
        },
        "IsBotInvoke": false,
        "IsDocumentWithCaption": false,
        "IsEdit": false,
        "IsEphemeral": false,
        "IsLottieSticker": false,
        "IsViewOnce": false,
        "IsViewOnceV2": false,
        "IsViewOnceV2Extension": false,
        "Message": {
            "messageContextInfo": {
                "deviceListMetadata": {
                    "recipientKeyHash": "7/X6lmVUmK+XvQ==",
                    "recipientTimestamp": 1757941168,
                    "senderKeyHash": "zJoVhuaxr37gtg==",
                    "senderTimestamp": 1757609052
                },
                "deviceListMetadataVersion": 2,
                "messageSecret": "iCKRcRmoTkEbID/W6qpAzSVDHVbGNIixVLRg7BSBIok="
            },
            "stickerMessage": {
                "URL": "https://mmg.whatsapp.net/v/t62.15575-24/34673292_1668944830467037_995523030343613521_n.enc?ccb=11-4&oh=01_Q5Aa2gGHjXxNKvrZRxGYnZrMCdwgXhaKjzE6pGhy-JjkeXWqhA&oe=68EF9109&_nc_sid=5e03e0&mms3=true",
                "directPath": "/v/t62.15575-24/34673292_1668944830467037_995523030343613521_n.enc?ccb=11-4&oh=01_Q5Aa2gGHjXxNKvrZRxGYnZrMCdwgXhaKjzE6pGhy-JjkeXWqhA&oe=68EF9109&_nc_sid=5e03e0",
                "fileEncSHA256": "UeLR8m7lYneJrZ1EzbHWEPEd7MkxQ8hNFwLu7bWXGCc=",
                "fileLength": 787612,
                "fileSHA256": "64D322ybEebeq54nWBWcP7fmZPUgngIX0rv/kqTJdw0=",
                "firstFrameLength": 13046,
                "firstFrameSidecar": "X855QTqTDstqoQ==",
                "isAiSticker": false,
                "isAnimated": true,
                "isAvatar": false,
                "isLottie": false,
                "mediaKey": "JoB30LqD8ClkRDKekEuPa9AcE3LAxId41291pvFfK6E=",
                "mediaKeyTimestamp": 1757942839,
                "mimetype": "image/webp",
                "stickerSentTS": 1757942839483
            }
        },
        "NewsletterMeta": null,
        "RawMessage": {
            "messageContextInfo": {
                "deviceListMetadata": {
                    "recipientKeyHash": "7/X6lmVUmK+XvQ==",
                    "recipientTimestamp": 1757941168,
                    "senderKeyHash": "zJoVhuaxr37gtg==",
                    "senderTimestamp": 1757609052
                },
                "deviceListMetadataVersion": 2,
                "messageSecret": "iCKRcRmoTkEbID/W6qpAzSVDHVbGNIixVLRg7BSBIok="
            },
            "stickerMessage": {
                "URL": "https://mmg.whatsapp.net/v/t62.15575-24/34673292_1668944830467037_995523030343613521_n.enc?ccb=11-4&oh=01_Q5Aa2gGHjXxNKvrZRxGYnZrMCdwgXhaKjzE6pGhy-JjkeXWqhA&oe=68EF9109&_nc_sid=5e03e0&mms3=true",
                "directPath": "/v/t62.15575-24/34673292_1668944830467037_995523030343613521_n.enc?ccb=11-4&oh=01_Q5Aa2gGHjXxNKvrZRxGYnZrMCdwgXhaKjzE6pGhy-JjkeXWqhA&oe=68EF9109&_nc_sid=5e03e0",
                "fileEncSHA256": "UeLR8m7lYneJrZ1EzbHWEPEd7MkxQ8hNFwLu7bWXGCc=",
                "fileLength": 787612,
                "fileSHA256": "64D322ybEebeq54nWBWcP7fmZPUgngIX0rv/kqTJdw0=",
                "firstFrameLength": 13046,
                "firstFrameSidecar": "X855QTqTDstqoQ==",
                "isAiSticker": false,
                "isAnimated": true,
                "isAvatar": false,
                "isLottie": false,
                "mediaKey": "JoB30LqD8ClkRDKekEuPa9AcE3LAxId41291pvFfK6E=",
                "mediaKeyTimestamp": 1757942839,
                "mimetype": "image/webp",
                "stickerSentTS": 1757942839483
            }
        },
        "RetryCount": 0,
        "SourceWebMsg": null,
        "UnavailableRequestID": ""
    },
    "token": "AHlZRW",
    "type": "Message"
}

