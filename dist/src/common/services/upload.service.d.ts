import { ConfigService } from '@nestjs/config';
export declare class UploadService {
    private configService;
    private readonly logger;
    private s3Client;
    constructor(configService: ConfigService);
    private initializeS3Client;
    generateUploadUrl(fileName: string, contentType: string, folder?: string, workspaceId?: string): Promise<{
        uploadUrl: string;
        fileKey: string;
        publicUrl: string;
    }>;
    deleteFile(fileKey: string): Promise<void>;
    generateDownloadUrl(fileKey: string, expiresIn?: number): Promise<string>;
    extractFileKeyFromUrl(url: string): string | null;
    uploadFile(file: Express.Multer.File, folder?: string, workspaceId?: string): Promise<{
        fileKey: string;
        publicUrl: string;
    }>;
    uploadKnowledgeFile(file: Express.Multer.File, workspaceId: string, vectorStorageId: string, fileName?: string): Promise<{
        fileKey: string;
        publicUrl: string;
    }>;
    validateImageFile(file: Express.Multer.File): boolean;
    validateKnowledgeFile(file: Express.Multer.File): boolean;
    listWorkspaceFiles(workspaceId: string, folder?: string): Promise<string[]>;
}
