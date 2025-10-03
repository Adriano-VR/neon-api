import { ModelQuery } from 'src/types/infTypes';
import { EventIdType } from './dto/params-event';
import { UpdateEventType } from './dto/update-event';
import { EventService } from './event.service';
export declare class EventController {
    private readonly eventService;
    constructor(eventService: EventService);
    private handleValidationError;
    create(body: any, req: any): Promise<{
        id: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        origin: string | null;
    }>;
    findAll(query: ModelQuery<'Event'>): Promise<{
        id: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        origin: string | null;
    }[] | {
        data: import("@prisma/client").Event[];
        count: number;
    }>;
    count(query: ModelQuery<'Event'>): Promise<{
        count: number;
    }>;
    findOne(params: any): Promise<{
        id: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        origin: string | null;
    }>;
    update(params: EventIdType, body: UpdateEventType): Promise<{
        id: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        data: import("@prisma/client/runtime/library").JsonValue | null;
        origin: string | null;
    }>;
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        message: string;
    }>;
}
