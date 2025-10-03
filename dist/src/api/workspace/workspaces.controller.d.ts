import { ModelQuery } from 'src/types/infTypes';
import { CreateWorkspaceDto } from './dto/create-workspace';
import { WorkspaceIdDto, WorkspaceSlugDto } from './dto/params-workspace';
import { UpdateWorkspaceDto } from './dto/update-workspace';
import { WorkspacesService } from './workspaces.service';
export declare class WorkspacesController {
    private readonly workspacesService;
    constructor(workspacesService: WorkspacesService);
    create(createWorkspaceDto: CreateWorkspaceDto, payload: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        is_default: boolean;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string | null;
    }>;
    findAll(query: ModelQuery<'Workspace'>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        is_default: boolean;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string | null;
    }[] | {
        data: import("@prisma/client").Workspace[];
        count: number;
    }>;
    count(query: ModelQuery<'Workspace'>): Promise<{
        count: number;
    }>;
    myWorkspaces(payload: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        is_default: boolean;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string | null;
    }[] | {
        data: import("@prisma/client").Workspace[];
        count: number;
    }>;
    findBySlug(params: WorkspaceSlugDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        is_default: boolean;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string | null;
    }>;
    findOne(params: WorkspaceIdDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        is_default: boolean;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string | null;
    }>;
    update(params: WorkspaceIdDto, updateWorkspaceDto: UpdateWorkspaceDto, payload: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        is_default: boolean;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string | null;
    }>;
    remove(params: WorkspaceIdDto): Promise<{
        message: string;
    }>;
    hardDelete(params: WorkspaceIdDto): Promise<{
        message: string;
    }>;
    setDefault(params: WorkspaceIdDto, payload: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        is_default: boolean;
        settings: import("@prisma/client/runtime/library").JsonValue;
        createdById: string | null;
    }>;
}
