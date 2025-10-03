import { ModelQuery } from 'src/types/infTypes';
import { VectorFileIdType } from './dto/params-vector-file';
import { UpdateVectorFileType } from './dto/update-vector-file';
import { VectorFileService } from './vector-file.service';
export declare class VectorFileController {
    private readonly vectorFileService;
    constructor(vectorFileService: VectorFileService);
    private handleValidationError;
    create(body: any, req: any): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        updatedAt: Date | null;
        url: string | null;
        content: string | null;
        meta_data: import("@prisma/client/runtime/library").JsonValue | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        usage: import("@prisma/client/runtime/library").JsonValue | null;
        contentHash: string | null;
        path: string | null;
        size: number | null;
        storageId: string | null;
    }>;
    findAll(query: ModelQuery<'VectorFile'>): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        updatedAt: Date | null;
        url: string | null;
        content: string | null;
        meta_data: import("@prisma/client/runtime/library").JsonValue | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        usage: import("@prisma/client/runtime/library").JsonValue | null;
        contentHash: string | null;
        path: string | null;
        size: number | null;
        storageId: string | null;
    }[] | {
        data: import("@prisma/client").VectorFile[];
        count: number;
    }>;
    count(query: ModelQuery<'VectorFile'>): Promise<{
        count: number;
    }>;
    findByStoreId(storeId: string, req: any): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        updatedAt: Date | null;
        url: string | null;
        content: string | null;
        meta_data: import("@prisma/client/runtime/library").JsonValue | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        usage: import("@prisma/client/runtime/library").JsonValue | null;
        contentHash: string | null;
        path: string | null;
        size: number | null;
        storageId: string | null;
    }[]>;
    findOne(params: any): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        updatedAt: Date | null;
        url: string | null;
        content: string | null;
        meta_data: import("@prisma/client/runtime/library").JsonValue | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        usage: import("@prisma/client/runtime/library").JsonValue | null;
        contentHash: string | null;
        path: string | null;
        size: number | null;
        storageId: string | null;
    }>;
    update(params: VectorFileIdType, body: UpdateVectorFileType): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        updatedAt: Date | null;
        url: string | null;
        content: string | null;
        meta_data: import("@prisma/client/runtime/library").JsonValue | null;
        filters: import("@prisma/client/runtime/library").JsonValue | null;
        usage: import("@prisma/client/runtime/library").JsonValue | null;
        contentHash: string | null;
        path: string | null;
        size: number | null;
        storageId: string | null;
    }>;
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        message: string;
    }>;
}
