import { ModelQuery } from 'src/types/infTypes';
import { TagService } from './tag.service';
export declare class TagController {
    private readonly tagService;
    constructor(tagService: TagService);
    private handleZodError;
    create(body: any): Promise<{
        id: string;
        name: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        color: string | null;
    }>;
    findAll(query: ModelQuery<'Tag'>): Promise<{
        id: string;
        name: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        color: string | null;
    }[]>;
    count(query: ModelQuery<'Tag'>): Promise<{
        count: number;
    }>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        color: string | null;
    }>;
    update(id: string, body: any): Promise<{
        id: string;
        name: string;
        workspaceId: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        color: string | null;
    }>;
    remove(id: string): Promise<void>;
}
