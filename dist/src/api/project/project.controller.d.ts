import { ModelQuery } from 'src/types/infTypes';
import { ProjectService } from './project.service';
import { ProjectIdDto, ProjectNameDto } from './dto/params-project';
import { UpdateProjectDto } from './dto/update-project';
export declare class ProjectController {
    private readonly projectService;
    constructor(projectService: ProjectService);
    create(body: any, req: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        createdBy: string;
    }>;
    findAll(query: ModelQuery<'Project'>): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        createdBy: string;
    }[] | {
        data: import("@prisma/client").Project[];
        count: number;
    }>;
    count(query: ModelQuery<'Project'>): Promise<number>;
    findOne(params: ProjectIdDto): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        createdBy: string;
    }>;
    findByName(params: ProjectNameDto): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        createdBy: string;
    }>;
    update(params: ProjectIdDto, updateProjectDto: UpdateProjectDto): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        status: import("@prisma/client").$Enums.Status;
        createdBy: string;
    }>;
    remove(params: ProjectIdDto): Promise<void>;
}
