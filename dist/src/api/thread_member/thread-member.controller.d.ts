import { ModelQuery } from 'src/types/infTypes';
import { ThreadMemberService } from './thread-member.service';
export declare class ThreadMemberController {
    private readonly threadMemberService;
    constructor(threadMemberService: ThreadMemberService);
    private handleValidationError;
    create(body: any, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        status: import("@prisma/client").$Enums.Status;
        createdById: string | null;
        threadId: string;
        entity: import("@prisma/client").$Enums.ThreadEntity;
        entityId: string;
    }>;
    findAll(query: ModelQuery<'ThreadMember'>): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        status: import("@prisma/client").$Enums.Status;
        createdById: string | null;
        threadId: string;
        entity: import("@prisma/client").$Enums.ThreadEntity;
        entityId: string;
    }[] | {
        data: import("@prisma/client").ThreadMember[];
        count: number;
    }>;
    count(query: ModelQuery<'ThreadMember'>): Promise<{
        count: number;
    }>;
    findByThread(params: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        status: import("@prisma/client").$Enums.Status;
        createdById: string | null;
        threadId: string;
        entity: import("@prisma/client").$Enums.ThreadEntity;
        entityId: string;
    }[]>;
    findByEntity(params: any): Promise<({
        createdBy: {
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            settings: import("@prisma/client/runtime/library").JsonValue | null;
            rating: number;
            role: import("@prisma/client").$Enums.Role;
            profilePicture: string | null;
            completedOnboarding: boolean;
            displayName: string | null;
            gender: string | null;
            birthDate: Date | null;
            cpf: string | null;
            whatsapp: string | null;
            bio: string | null;
            emailConfirmed: boolean;
            username: string;
            workspaceSelectedId: string | null;
        } | null;
        thread: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            type: import("@prisma/client").$Enums.ThreadType;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            status: import("@prisma/client").$Enums.Status;
            context: import("@prisma/client/runtime/library").JsonValue | null;
            title: string | null;
            responsable: import("@prisma/client/runtime/library").JsonValue | null;
            isFavorite: boolean;
            isArchived: boolean;
            isDeleted: boolean;
            isMuted: boolean;
            isPinned: boolean;
            projectStageId: string | null;
            internalId: string | null;
            redFlag: boolean;
            duration: number | null;
            endTime: Date | null;
            flowId: string | null;
            startTime: Date | null;
            taskExecutionId: string | null;
            bugged: boolean;
            buggedAt: Date | null;
            buggedDescription: string | null;
            npsComment: string | null;
            npsCreatedAt: Date | null;
            npsRating: number | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        status: import("@prisma/client").$Enums.Status;
        createdById: string | null;
        threadId: string;
        entity: import("@prisma/client").$Enums.ThreadEntity;
        entityId: string;
    })[]>;
    findOne(params: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        status: import("@prisma/client").$Enums.Status;
        createdById: string | null;
        threadId: string;
        entity: import("@prisma/client").$Enums.ThreadEntity;
        entityId: string;
    }>;
    update(params: any, body: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        status: import("@prisma/client").$Enums.Status;
        createdById: string | null;
        threadId: string;
        entity: import("@prisma/client").$Enums.ThreadEntity;
        entityId: string;
    }>;
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        message: string;
    }>;
}
