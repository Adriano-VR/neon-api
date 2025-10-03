import { Contact, Dialog } from '@prisma/client';
import { DialogService } from 'src/api/dialog/dialog.service';
import { ThreadService } from 'src/api/thread/thread.service';
import { WebhookRequest } from 'src/types/webhook-request';
import { WuzapiApiService } from '../services/wuzapi-api.service';
import { ChatPresenceRequest, DeleteMessageRequest, DownloadMediaRequest, DownloadMediaResponse, MarkReadRequest, MessageAudioRequest, MessageButtonsRequest, MessageContactRequest, MessageDocumentRequest, MessageImageRequest, MessageListRequest, MessageLocationRequest, MessagePollRequest, MessageResponse, MessageStickerRequest, MessageTemplateRequest, MessageTextRequest, MessageVideoRequest, ReactionRequest, WuzapiResponse } from '../types/wuzapi.types';
export declare class WuzapiChatService {
    private readonly wuzapiApiService;
    private readonly threadService;
    private readonly dialogService;
    private readonly logger;
    constructor(wuzapiApiService: WuzapiApiService, threadService: ThreadService, dialogService: DialogService);
    sendText(userToken: string, messageData: MessageTextRequest): Promise<{
        wuzapiResponse: WuzapiResponse<MessageResponse>;
        dialog: Dialog;
    }>;
    editMessage(userToken: string, editData: {
        Id: string;
        Phone: string;
        Body: string;
    }): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    sendImage(userToken: string, messageData: MessageImageRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendAudio(userToken: string, messageData: MessageAudioRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendVideo(userToken: string, messageData: MessageVideoRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendDocument(userToken: string, messageData: MessageDocumentRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendSticker(userToken: string, messageData: MessageStickerRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendLocation(userToken: string, messageData: MessageLocationRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendContact(userToken: string, messageData: MessageContactRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendTemplate(userToken: string, messageData: MessageTemplateRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendButtons(userToken: string, messageData: MessageButtonsRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendList(userToken: string, messageData: MessageListRequest): Promise<WuzapiResponse<MessageResponse>>;
    sendPoll(userToken: string, messageData: MessagePollRequest): Promise<WuzapiResponse<MessageResponse>>;
    deleteMessage(userToken: string, deleteData: DeleteMessageRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    markAsRead(userToken: string, markData: MarkReadRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    reactToMessage(userToken: string, reactionData: ReactionRequest): Promise<WuzapiResponse<MessageResponse>>;
    downloadImage(userToken: string, downloadData: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
    downloadVideo(userToken: string, downloadData: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
    downloadDocument(userToken: string, downloadData: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
    setChatPresence(userToken: string, presenceData: ChatPresenceRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    createDialog({ contact, message, timestamp, threadId, sender, }: {
        contact: Contact;
        message: string;
        timestamp: string;
        threadId: string;
        sender: WebhookRequest['sender'];
    }): Promise<Dialog>;
    createErrorDialog({ contact, message, timestamp, threadId, sender, error, }: {
        contact: Contact;
        message: string;
        timestamp: string;
        threadId: string;
        sender: WebhookRequest['sender'];
        error: string;
    }): Promise<Dialog>;
    downloadAudio(userToken: string, downloadData: DownloadMediaRequest): Promise<WuzapiResponse<DownloadMediaResponse>>;
}
