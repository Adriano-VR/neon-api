import { ModelQuery } from 'src/types/infTypes';
import { ModelService } from './model.service';
export declare class ModelController {
    private readonly modelService;
    constructor(modelService: ModelService);
    findAll(query: ModelQuery<'Model'>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        slug: string;
        description: string | null;
        version: string | null;
        status: string;
        internal: boolean;
        providerId: string;
    }[] | {
        data: import("@prisma/client").Model[];
        count: number;
    }>;
    count(query: ModelQuery<'Model'>): Promise<{
        count: number;
    }>;
}
