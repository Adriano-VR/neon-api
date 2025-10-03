import { PrismaService } from '../../prisma/prisma.service';
import { WidgetContact, WidgetMessage, MessageRole } from '@prisma/client';
export interface CreateWidgetContactData {
    agentId: string;
    userId: string;
    ipAddress?: string;
    userAgent?: string;
    country?: string;
    city?: string;
    region?: string;
    timezone?: string;
    language?: string;
    referrer?: string;
    metadata?: any;
}
export interface CreateWidgetMessageData {
    widgetContactId: string;
    message: string;
    role: MessageRole;
    metadata?: any;
}
export declare class WidgetContactService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createOrUpdateContact(data: CreateWidgetContactData): Promise<WidgetContact>;
    findContact(agentId: string, userId: string): Promise<WidgetContact | null>;
    createMessage(data: CreateWidgetMessageData): Promise<WidgetMessage>;
    getContactMessages(widgetContactId: string, limit?: number): Promise<WidgetMessage[]>;
    getContactStats(agentId: string): Promise<{
        totalContacts: number;
        activeContacts: number;
        totalMessages: number;
    }>;
    getLocationFromIP(ipAddress: string): Promise<{
        country?: string;
        city?: string;
        region?: string;
    }>;
}
