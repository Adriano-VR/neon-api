import { NotificationService } from './notification.service';
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: NotificationService);
    private handleZodError;
    findAll(query: any, req: any): Promise<({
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
    count(query: any, req: any): Promise<{
        count: number;
    }>;
    findOne(params: any, req: any): Promise<{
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
    create(createNotificationDto: any, req: any): Promise<{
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
    update(params: any, updateNotificationDto: any, req: any): Promise<{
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
    markAsRead(params: any, req: any): Promise<{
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
    markAllAsRead(req: any): Promise<{
        updatedCount: number;
    }>;
    remove(params: any, req: any): Promise<void>;
}
