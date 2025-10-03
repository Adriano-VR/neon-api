import { ModelQuery } from 'src/types/infTypes';
import { UploadService } from '../../common/services/upload.service';
import { FileService } from '../file/file.service';
import { VectorFileService } from '../vector-file/vector-file.service';
import { StorageIdType } from './dto/params-storage';
import { UpdateStorageType } from './dto/update-storage';
import { StorageService } from './storage.service';
export declare class StorageController {
    private readonly storageService;
    private readonly vectorFileService;
    private readonly fileService;
    private readonly uploadService;
    constructor(storageService: StorageService, vectorFileService: VectorFileService, fileService: FileService, uploadService: UploadService);
    private handleValidationError;
    create(body: any, req: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        size: number;
    }>;
    findAll(query: ModelQuery<'Storage'>): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        size: number;
    }[] | {
        data: import("@prisma/client").Storage[];
        count: number;
    }>;
    count(query: ModelQuery<'Storage'>): Promise<{
        count: number;
    }>;
    findOne(params: any): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        size: number;
    }>;
    update(params: StorageIdType, body: UpdateStorageType): Promise<{
        id: string;
        name: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        size: number;
    }>;
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        message: string;
    }>;
    createFile(params: any, body: any, file: Express.Multer.File, req: any): Promise<{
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
    createRegularFile(params: any, body: any, file: Express.Multer.File, req: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        url: string | null;
        meta_data: import("@prisma/client/runtime/library").JsonValue | null;
        path: string | null;
        size: number;
        storageId: string;
    }>;
    getFiles(params: any, req: any): Promise<{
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
    getRegularFiles(params: any, req: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        url: string | null;
        meta_data: import("@prisma/client/runtime/library").JsonValue | null;
        path: string | null;
        size: number;
        storageId: string;
    }[]>;
}
