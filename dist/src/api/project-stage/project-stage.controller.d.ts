import { ModelQuery } from 'src/types/infTypes';
import { ProjectStageService } from './project-stage.service';
import { CreateProjectStageDto } from './dto/create-project-stage';
import { ProjectStageIdDto, ProjectStageNameDto } from './dto/params-project-stage';
import { UpdateProjectStageDto } from './dto/update-project-stage';
export declare class ProjectStageController {
    private readonly projectStageService;
    constructor(projectStageService: ProjectStageService);
    create(createProjectStageDto: CreateProjectStageDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        projectId: string;
        order: number;
    }>;
    findAll(query: ModelQuery<'ProjectStage'>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        projectId: string;
        order: number;
    }[] | {
        data: import("@prisma/client").ProjectStage[];
        count: number;
    }>;
    count(query: ModelQuery<'ProjectStage'>): Promise<number>;
    findOne(params: ProjectStageIdDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        projectId: string;
        order: number;
    }>;
    findByName(params: ProjectStageNameDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        projectId: string;
        order: number;
    }>;
    update(params: ProjectStageIdDto, updateProjectStageDto: UpdateProjectStageDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        projectId: string;
        order: number;
    }>;
    remove(params: ProjectStageIdDto): Promise<void>;
}
