import { ModelQuery } from 'src/types/infTypes';
import { CredentialService } from './credential.service';
export declare class CredentialController {
    private readonly credentialService;
    constructor(credentialService: CredentialService);
    private handleValidationError;
    create(body: any): Promise<{
        id: string;
        name: string | null;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.CredentialType;
        slug: string;
        status: import("@prisma/client").$Enums.CredentialStatus;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        tools: import("@prisma/client/runtime/library").JsonValue | null;
        mcpServerId: string | null;
    }>;
    findAll(query: ModelQuery<'Credential'>): Promise<{
        id: string;
        name: string | null;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.CredentialType;
        slug: string;
        status: import("@prisma/client").$Enums.CredentialStatus;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        tools: import("@prisma/client/runtime/library").JsonValue | null;
        mcpServerId: string | null;
    }[] | {
        data: import("@prisma/client").Credential[];
        count: number;
    }>;
    count(query: ModelQuery<'Credential'>): Promise<{
        count: number;
    }>;
    findOne(params: any): Promise<{
        id: string;
        name: string | null;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.CredentialType;
        slug: string;
        status: import("@prisma/client").$Enums.CredentialStatus;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        tools: import("@prisma/client/runtime/library").JsonValue | null;
        mcpServerId: string | null;
    }>;
    findByUuid(params: any): Promise<{
        id: string;
        name: string | null;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.CredentialType;
        slug: string;
        status: import("@prisma/client").$Enums.CredentialStatus;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        tools: import("@prisma/client/runtime/library").JsonValue | null;
        mcpServerId: string | null;
    }>;
    update(params: any, body: any, include: any): Promise<{
        id: string;
        name: string | null;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.CredentialType;
        slug: string;
        status: import("@prisma/client").$Enums.CredentialStatus;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        tools: import("@prisma/client/runtime/library").JsonValue | null;
        mcpServerId: string | null;
    }>;
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        id: string;
        name: string | null;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.CredentialType;
        slug: string;
        status: import("@prisma/client").$Enums.CredentialStatus;
        settings: import("@prisma/client/runtime/library").JsonValue | null;
        agentId: string | null;
        appId: string | null;
        tools: import("@prisma/client/runtime/library").JsonValue | null;
        mcpServerId: string | null;
    }>;
}
