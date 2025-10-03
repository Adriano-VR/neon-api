import { WidgetContactService } from './widget-contact.service';
import { PrismaService } from '../../prisma/prisma.service';
export declare class WidgetStatsController {
    private readonly prisma;
    private readonly widgetContactService;
    constructor(prisma: PrismaService, widgetContactService: WidgetContactService);
    getWidgetStats(agentId: string): Promise<{
        agent: {
            id: string;
            name: string;
            slug: string;
            status: import("@prisma/client").$Enums.Status;
        };
        stats: {
            totalContacts: number;
            activeContacts: number;
            totalMessages: number;
        };
        recentContacts: {
            id: string;
            _count: {
                messages: number;
            };
            userId: string;
            ipAddress: string | null;
            country: string | null;
            city: string | null;
            firstVisit: Date;
            lastVisit: Date;
            visitCount: number;
        }[];
        recentMessages: {
            id: string;
            message: string;
            timestamp: Date;
            role: import("@prisma/client").$Enums.MessageRole;
            widgetContact: {
                userId: string;
                ipAddress: string | null;
            };
        }[];
        timestamp: string;
    }>;
    getWidgetContacts(agentId: string): Promise<{
        agent: {
            id: string;
            name: string;
        };
        contacts: ({
            messages: {
                id: string;
                createdAt: Date;
                metadata: import("@prisma/client/runtime/library").JsonValue;
                message: string;
                timestamp: Date;
                role: import("@prisma/client").$Enums.MessageRole;
                widgetContactId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            agentId: string;
            userId: string;
            referrer: string | null;
            region: string | null;
            ipAddress: string | null;
            userAgent: string | null;
            country: string | null;
            city: string | null;
            timezone: string | null;
            language: string | null;
            firstVisit: Date;
            lastVisit: Date;
            visitCount: number;
        })[];
        total: number;
        timestamp: string;
    }>;
}
