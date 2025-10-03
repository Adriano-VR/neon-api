import { Contact, Thread } from 'prisma/types';
import { AgentWithPayload } from 'src/api/chat/chat.service';
import { ContactService } from 'src/api/contact/contact.service';
import { CredentialService, CredentialWithWorkspace } from 'src/api/credential/credential.service';
import { DialogService } from 'src/api/dialog/dialog.service';
import { ThreadService } from 'src/api/thread/thread.service';
import { ThreadMemberService } from 'src/api/thread_member/thread-member.service';
import { AgentVoltService } from 'src/services/agent-volt.service';
import { ContactProcessingService } from 'src/services/contact-processing.service';
import { LocalQueueService } from 'src/services/local-queue.service';
import { WebhookRequest } from 'src/types/webhook-request';
import { WebSocketService } from 'src/websocket/websocket.service';
import { WuzapiChatService } from '../chat/wuzapi-chat.service';
import { WuzapiUserService } from '../user/wuzapi-user.service';
import { InternalWebhookConnectedEventService } from './services/internal-webhook-connected-event.service';
import { AudioMessage, ContactMessage, DocumentMessage, ImageMessage, LocationMessage, VideoMessage, WebhookMessageEvent } from './types/Message-event';
import { WebhookMessageMediaEvent } from './types/Message-media-event';
import { InternalWebhookEvent } from './types/type';
export declare class InternalWebhookService {
    private readonly threadService;
    private readonly contactService;
    private readonly dialogService;
    private readonly credentialService;
    private readonly threadMemberService;
    private readonly wuzapiUserService;
    private readonly wuzapiChatService;
    private readonly agentVoltService;
    private readonly contactProcessingService;
    private readonly localQueueService;
    private readonly internalWebhookConnectedEventService;
    private readonly webSocketService;
    constructor(threadService: ThreadService, contactService: ContactService, dialogService: DialogService, credentialService: CredentialService, threadMemberService: ThreadMemberService, wuzapiUserService: WuzapiUserService, wuzapiChatService: WuzapiChatService, agentVoltService: AgentVoltService, contactProcessingService: ContactProcessingService, localQueueService: LocalQueueService, internalWebhookConnectedEventService: InternalWebhookConnectedEventService, webSocketService: WebSocketService);
    private readonly logger;
    logEvent(eventData: InternalWebhookEvent): void;
    processPushName(pushName: string, verifiedName: any): string;
    private parseWuzapiTimestamp;
    private isRecentMessage;
    handleMessage(eventData: WebhookMessageEvent): Promise<void>;
    onReceiveInboundMessage({ usableData, event, credential, }: {
        usableData: any;
        event: WebhookMessageEvent;
        credential: CredentialWithWorkspace;
    }): Promise<void>;
    getQueueDebugInfo(): {
        timestamp: string;
        queueStats: {
            general: {
                totalQueues: number;
                totalTasks: number;
                processingQueues: number;
                queueDetails: Record<string, any>;
            };
            contactQueue: {
                pending: number;
                processing: boolean;
                tasks: Array<{
                    key: string;
                    id: string;
                    attempts: number;
                    timestamp: number;
                }>;
            };
            allQueues: Record<string, {
                pending: number;
                processing: boolean;
                tasks: Array<{
                    key: string;
                    id: string;
                    attempts: number;
                    timestamp: number;
                }>;
            }>;
        };
        localQueueStatus: Record<string, {
            pending: number;
            processing: boolean;
            tasks: Array<{
                key: string;
                id: string;
                attempts: number;
                timestamp: number;
            }>;
        }>;
        localQueueStats: {
            totalQueues: number;
            totalTasks: number;
            processingQueues: number;
            queueDetails: Record<string, any>;
        };
    };
    getResponsable(crendential: CredentialWithWorkspace): WebhookRequest['sender'];
    onReceiveOutboundMessage({ usableData, credential, }: {
        usableData: any;
        credential: CredentialWithWorkspace;
    }): Promise<void>;
    getContact(whatsappNumber: string, workspaceId?: string): Promise<Contact | null>;
    createDialog(data: {
        threadId: string;
        content: WebhookRequest['content'];
        sender: WebhookRequest['sender'];
        destination: WebhookRequest['destination'];
        metadata: WebhookRequest['metadata'];
        event: WebhookMessageEvent;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        timestamp: Date | null;
        content: import("@prisma/client/runtime/library").JsonValue | null;
        sessionId: string | null;
        threadId: string | null;
        sender: import("@prisma/client/runtime/library").JsonValue | null;
        destination: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    emitNewMessageWebSocket(threadId: string, dialog: any, contact: any): Promise<void>;
    getUserAvatar({ whatsappNumber, token, }: {
        whatsappNumber: string;
        token: string;
    }): Promise<string | undefined>;
    mapMessageContent({ type, message, }: {
        message: WebhookMessageEvent['event']['Message'] | WebhookMessageMediaEvent['event']['Message'];
        type: string;
    }): {
        type: string;
        payload: {
            interactiveType: string;
            buttonParamsJSON: string;
            buttons: import("./types/Message-event").InteractiveButton[];
            text?: undefined;
            mediaType?: undefined;
            mimetype?: undefined;
            fileSize?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            media?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            interactiveType: string;
            buttons: import("./types/Message-event").InteractiveButton[];
            buttonParamsJSON?: undefined;
            text?: undefined;
            mediaType?: undefined;
            mimetype?: undefined;
            fileSize?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            media?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            text: string | undefined;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            mediaType?: undefined;
            mimetype?: undefined;
            fileSize?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            media?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            mediaType: string;
            mimetype: string;
            fileSize: number;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            text?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            media?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            mediaType: string;
            mimetype: string;
            fileSize: number;
            fileName: string;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            text?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            media?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            mediaType: string;
            latitude: number;
            longitude: number;
            thumbnail: string | undefined;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            text?: undefined;
            mimetype?: undefined;
            fileSize?: undefined;
            fileName?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            media?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            mediaType: string;
            vcard: string;
            displayName: string;
            contactJid: string | undefined;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            text?: undefined;
            mimetype?: undefined;
            fileSize?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            media?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            mediaType: string;
            media: string;
            mimetype: string;
            fileSize: number;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            text?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            media: null;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            text?: undefined;
            mediaType?: undefined;
            mimetype?: undefined;
            fileSize?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            message?: undefined;
        };
    } | {
        type: string;
        payload: {
            message: import("./types/Message-event").Message | import("./types/Message-media-event").Message;
            interactiveType?: undefined;
            buttonParamsJSON?: undefined;
            buttons?: undefined;
            text?: undefined;
            mediaType?: undefined;
            mimetype?: undefined;
            fileSize?: undefined;
            fileName?: undefined;
            latitude?: undefined;
            longitude?: undefined;
            thumbnail?: undefined;
            vcard?: undefined;
            displayName?: undefined;
            contactJid?: undefined;
            media?: undefined;
        };
    };
    mountDialogData(data: {
        contact: Contact;
        event: WebhookMessageEvent;
        usableData: any;
    }): Omit<WebhookRequest, 'session_id'>;
    sendMessageToAgent(data: {
        agent: AgentWithPayload;
        thread: Thread;
        contact: Contact;
        token: string;
        inputAgentText: string;
    }): Promise<{
        wuzapiResponse: import("..").WuzapiResponse<import("..").MessageResponse>;
        dialog: import("prisma/types").Dialog;
    } | null>;
    private isConnectionRequiresCommand;
    maybeRedirectToAgent({ thread, credential, usableData, contact, }: {
        thread: Thread;
        credential: CredentialWithWorkspace;
        usableData: any;
        contact: Contact;
    }): Promise<void>;
    processMediaMessage(eventData: WebhookMessageEvent): Promise<any | null>;
    processAudioMessage(token: string, audioMessage: AudioMessage): Promise<any>;
    processVideoMessage(token: string, videoMessage: VideoMessage): Promise<any>;
    processImageMessage(token: string, imageMessage: ImageMessage): Promise<any>;
    processDocumentMessage(token: string, documentMessage: DocumentMessage): Promise<any>;
    processStickerMessage(token: string, stickerMessage: any): Promise<any>;
    processLocationMessage(token: string, locationMessage: LocationMessage): Promise<any>;
    processContactMessage(token: string, contactMessage: ContactMessage): Promise<any>;
    private parseVCard;
    processInteractiveMessage(eventData: WebhookMessageEvent, preliminaryMessage: any): Promise<any>;
    processPaymentMessage(eventData: WebhookMessageEvent, preliminaryMessage: any): Promise<any>;
}
