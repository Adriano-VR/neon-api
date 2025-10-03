import { McpServerService } from './mcp-server.service';
export declare class PublicMcpServerController {
    private readonly mcpServerService;
    constructor(mcpServerService: McpServerService);
    findPublic(query: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        description: string | null;
        url: string | null;
        version: string | null;
        status: import("@prisma/client").$Enums.McpServerStatus;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string;
        projectId: string | null;
        tools: import("@prisma/client/runtime/library").JsonValue | null;
        logoUrl: string | null;
        port: number | null;
        protocol: string;
        visibility: import("@prisma/client").$Enums.Visibility;
        inMarketplace: boolean;
    }[]>;
}
