import { ModelQuery } from 'src/types/infTypes';
import { FlowIdType } from './dto/params-flow';
import { UpdateFlowType } from './dto/update-flow';
import { FlowService } from './flow.service';
export declare class FlowController {
    private readonly flowService;
    constructor(flowService: FlowService);
    private handleValidationError;
    create(body: any, req: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        debugMode: boolean;
        eventsToSkip: import("@prisma/client/runtime/library").JsonValue | null;
        storeEvents: boolean;
        stream: boolean | null;
        streamIntermediateSteps: boolean;
        definition: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findAll(query: ModelQuery<'Flow'>): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        debugMode: boolean;
        eventsToSkip: import("@prisma/client/runtime/library").JsonValue | null;
        storeEvents: boolean;
        stream: boolean | null;
        streamIntermediateSteps: boolean;
        definition: import("@prisma/client/runtime/library").JsonValue | null;
    }[] | {
        data: import("@prisma/client").Flow[];
        count: number;
    }>;
    findAllWithStats(query: ModelQuery<'Flow'>): Promise<({
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        debugMode: boolean;
        eventsToSkip: import("@prisma/client/runtime/library").JsonValue | null;
        storeEvents: boolean;
        stream: boolean | null;
        streamIntermediateSteps: boolean;
        definition: import("@prisma/client/runtime/library").JsonValue | null;
    } & {
        _count: {
            nodes: number;
            edges: number;
            threads: number;
        };
    })[]>;
    count(query: ModelQuery<'Flow'>): Promise<{
        count: number;
    }>;
    findOne(params: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        debugMode: boolean;
        eventsToSkip: import("@prisma/client/runtime/library").JsonValue | null;
        storeEvents: boolean;
        stream: boolean | null;
        streamIntermediateSteps: boolean;
        definition: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findOneWithNodes(params: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        debugMode: boolean;
        eventsToSkip: import("@prisma/client/runtime/library").JsonValue | null;
        storeEvents: boolean;
        stream: boolean | null;
        streamIntermediateSteps: boolean;
        definition: import("@prisma/client/runtime/library").JsonValue | null;
    } & {
        nodes: any[];
        edges: any[];
    }>;
    getFlowStats(params: any): Promise<any>;
    update(params: FlowIdType, body: UpdateFlowType): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        debugMode: boolean;
        eventsToSkip: import("@prisma/client/runtime/library").JsonValue | null;
        storeEvents: boolean;
        stream: boolean | null;
        streamIntermediateSteps: boolean;
        definition: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        message: string;
    }>;
    toggleStatus(params: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        debugMode: boolean;
        eventsToSkip: import("@prisma/client/runtime/library").JsonValue | null;
        storeEvents: boolean;
        stream: boolean | null;
        streamIntermediateSteps: boolean;
        definition: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
}
