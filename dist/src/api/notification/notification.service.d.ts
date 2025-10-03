import { PrismaService } from 'src/prisma/prisma.service';
import { ModelQuery } from 'src/types/infTypes';
export declare class NotificationService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(query: any): Promise<({
        [x: string]: never;
        [x: number]: never;
        [x: symbol]: never;
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    })[]>;
    count(query: ModelQuery<'Notification'>): Promise<number>;
    findOne(id: string, userId: string): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
    create(data: any): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
    update(id: string, data: any, userId: string): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
    markAsRead(id: string, userId: string): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
    markAllAsRead(userId: string): Promise<{
        updatedCount: number;
    }>;
    remove(id: string, userId: string): Promise<void>;
    createAgentCreatedNotification(workspaceId: string, profileId: string, agentName: string): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
    createProjectUpdatedNotification(workspaceId: string, profileId: string, projectName: string): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
    createContactAddedNotification(workspaceId: string, profileId: string, contactName: string): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
    createFlowCreatedNotification(workspaceId: string, profileId: string, flowName: string): Promise<{
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        title: string;
        isRead: boolean;
        profileId: string;
    }>;
}
