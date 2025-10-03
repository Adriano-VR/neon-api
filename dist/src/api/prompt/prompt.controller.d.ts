import { ModelQuery } from 'src/types/infTypes';
import { CreatePromptDto } from './dto/create-prompt';
import { PromptIdDto, PromptSlugDto } from './dto/params-prompt';
import { UpdatePromptDto } from './dto/update-prompt';
import { PromptService } from './prompt.service';
export declare class PromptController {
    private readonly promptService;
    constructor(promptService: PromptService);
    create(createPromptDto: CreatePromptDto): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        content: string | null;
        projectId: string;
        category: string | null;
        title: string;
        contentJson: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findAll(query: ModelQuery<'Prompt'>): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        content: string | null;
        projectId: string;
        category: string | null;
        title: string;
        contentJson: import("@prisma/client/runtime/library").JsonValue | null;
    }[] | {
        data: import("@prisma/client").Prompt[];
        count: number;
    }>;
    count(query: ModelQuery<'Prompt'>): Promise<{
        count: number;
    }>;
    findOne(params: PromptIdDto): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        content: string | null;
        projectId: string;
        category: string | null;
        title: string;
        contentJson: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findBySlug(params: PromptSlugDto): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        content: string | null;
        projectId: string;
        category: string | null;
        title: string;
        contentJson: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    update(params: PromptIdDto, updatePromptDto: UpdatePromptDto): Promise<{
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        content: string | null;
        projectId: string;
        category: string | null;
        title: string;
        contentJson: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    remove(params: PromptIdDto): Promise<{
        message: string;
    }>;
    hardDelete(params: PromptIdDto): Promise<{
        message: string;
    }>;
}
