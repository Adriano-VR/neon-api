import { Dialog } from '@prisma/client';
import { ChatPresenceRequest, DeleteMessageRequest, DownloadMediaRequest, DownloadMediaResponse, MarkReadRequest, MessageAudioRequest, MessageButtonsRequest, MessageContactRequest, MessageDocumentRequest, MessageImageRequest, MessageListRequest, MessageLocationRequest, MessagePollRequest, MessageResponse, MessageStickerRequest, MessageTemplateRequest, MessageTextRequest, MessageVideoRequest, ReactionRequest, WuzapiResponse } from '../types/wuzapi.types';
import { WuzapiChatService } from './wuzapi-chat.service';
export declare class WuzapiChatController {
    private readonly wuzapiChatService;
    constructor(wuzapiChatService: WuzapiChatService);
    sendText(userToken: string, messageDto: MessageTextRequest): Promise<{
        wuzapiResponse: WuzapiResponse<MessageResponse>;
        dialog: Dialog;
    }>;
    editMessage(userToken: string, editDto: {
        Id: string;
        Phone: string;
        Body: string;
    }): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    sendImage(userToken: string, messageDto: MessageImageRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendAudio(userToken: string, messageDto: MessageAudioRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendVideo(userToken: string, messageDto: MessageVideoRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendDocument(userToken: string, messageDto: MessageDocumentRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendSticker(userToken: string, messageDto: MessageStickerRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendLocation(userToken: string, messageDto: MessageLocationRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendContact(userToken: string, messageDto: MessageContactRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendTemplate(userToken: string, messageDto: MessageTemplateRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendButtons(userToken: string, messageDto: MessageButtonsRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendList(userToken: string, messageDto: MessageListRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendPoll(userToken: string, messageDto: MessagePollRequest): Promise<WuzapiResponse<MessageResponse>>;
    deleteMessage(userToken: string, deleteDto: DeleteMessageRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    markAsRead(userToken: string, markDto: MarkReadRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    reactToMessage(userToken: string, reactionDto: ReactionRequest): Promise<WuzapiResponse<MessageResponse>>;
    downloadImage(userToken: string, downloadDto: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
    downloadVideo(userToken: string, downloadDto: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
    downloadDocument(userToken: string, downloadDto: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
    downloadAudio(userToken: string, downloadDto: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
    setChatPresence(userToken: string, presenceDto: ChatPresenceRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
}
