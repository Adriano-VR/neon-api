import { Contact } from 'prisma/types';
import { ThreadMemberService } from 'src/api/thread_member/thread-member.service';
import { ContactService } from '../api/contact/contact.service';
import { ThreadService } from '../api/thread/thread.service';
import { LocalQueueService } from './local-queue.service';
export interface ContactCreationData {
    whatsappNumber: string;
    pushName: string;
    workspaceId: string;
    avatar?: string;
    messageId?: string;
    timestamp?: number;
    threadData: {
        context: string;
        responsable: any;
    };
}
export interface ContactCreationResult {
    contact: Contact;
    thread: any;
    threadMember: any;
}
export declare class ContactProcessingService {
    private readonly contactService;
    private readonly threadService;
    private readonly threadMemberService;
    private readonly localQueueService;
    private readonly logger;
    private readonly QUEUE_NAME;
    constructor(contactService: ContactService, threadService: ThreadService, threadMemberService: ThreadMemberService, localQueueService: LocalQueueService);
    processContactCreation(data: ContactCreationData): Promise<ContactCreationResult>;
    getExistingContact(whatsappNumber: string, workspaceId: string): Promise<Contact | null>;
    private generateQueueKey;
    private processContactAndMessage;
    private createContactWithDependencies;
    private isUniqueConstraintError;
    private findContactThread;
    private findContactThreadMember;
    getProcessingStatus(): {
        pending: number;
        processing: boolean;
        tasks: any[];
    };
    getDetailedStats(): {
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
    clearProcessingQueue(): void;
}
