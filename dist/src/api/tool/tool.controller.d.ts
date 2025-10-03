import { ModelQuery } from 'src/types/infTypes';
import { ToolIdType } from './dto/params-tool';
import { UpdateToolType } from './dto/update-tool';
import { ToolService } from './tool.service';
export declare class ToolController {
    private readonly toolService;
    constructor(toolService: ToolService);
    private handleValidationError;
    create(body: any, req: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.ToolsType | null;
        isActive: boolean;
        slug: string;
        description: string | null;
        parameters: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        config: import("@prisma/client/runtime/library").JsonValue;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findAll(query: ModelQuery<'Tool'>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.ToolsType | null;
        isActive: boolean;
        slug: string;
        description: string | null;
        parameters: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        config: import("@prisma/client/runtime/library").JsonValue;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
    }[] | {
        data: import("@prisma/client").Tool[];
        count: number;
    }>;
    count(query: ModelQuery<'Tool'>): Promise<{
        count: number;
    }>;
    findOne(params: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.ToolsType | null;
        isActive: boolean;
        slug: string;
        description: string | null;
        parameters: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        config: import("@prisma/client/runtime/library").JsonValue;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findBySlug(params: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.ToolsType | null;
        isActive: boolean;
        slug: string;
        description: string | null;
        parameters: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        config: import("@prisma/client/runtime/library").JsonValue;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    update(params: ToolIdType, body: UpdateToolType): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.ToolsType | null;
        isActive: boolean;
        slug: string;
        description: string | null;
        parameters: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        config: import("@prisma/client/runtime/library").JsonValue;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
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
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.ToolsType | null;
        isActive: boolean;
        slug: string;
        description: string | null;
        parameters: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        config: import("@prisma/client/runtime/library").JsonValue;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findByAgent(agentId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.ToolsType | null;
        isActive: boolean;
        slug: string;
        description: string | null;
        parameters: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        config: import("@prisma/client/runtime/library").JsonValue;
        inputSchema: import("@prisma/client/runtime/library").JsonValue | null;
        outputSchema: import("@prisma/client/runtime/library").JsonValue | null;
    }[]>;
}
