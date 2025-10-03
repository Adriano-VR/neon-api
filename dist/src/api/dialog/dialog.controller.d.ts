import { ModelQuery } from 'src/types/infTypes';
import { DialogService } from './dialog.service';
export declare class DialogController {
    private readonly dialogService;
    constructor(dialogService: DialogService);
    private handleValidationError;
    create(body: any): Promise<{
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
    findAll(query: ModelQuery<'Dialog'>): Promise<{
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
    }[] | {
        data: import("@prisma/client").Dialog[];
        count: number;
    }>;
    count(query: ModelQuery<'Dialog'>): Promise<{
        count: number;
    }>;
    findOne(params: any): Promise<{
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
    findByUuid(params: any): Promise<{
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
    update(params: any, body: any): Promise<{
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
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        message: string;
    }>;
}
