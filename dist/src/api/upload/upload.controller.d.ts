import { UploadService } from '../../common/services/upload.service';
export declare class UploadController {
    private readonly uploadService;
    constructor(uploadService: UploadService);
    uploadProfilePicture(req: any, file: Express.Multer.File): Promise<{
        fileKey: string;
        publicUrl: string;
        message: string;
    }>;
    uploadKnowledgeFile(req: any, workspaceId: string, vectorStorageId: string, body: {
        fileName?: string;
    }, file: Express.Multer.File): Promise<{
        fileKey: string;
        publicUrl: string;
        fileName: string;
        size: number;
        mimeType: string;
        workspaceId: string;
        vectorStorageId: string;
        message: string;
    }>;
    uploadWorkspaceFile(req: any, workspaceId: string, body: {
        folder?: string;
    }, file: Express.Multer.File): Promise<{
        fileKey: string;
        publicUrl: string;
        fileName: string;
        size: number;
        mimeType: string;
        workspaceId: string;
        folder: string;
        message: string;
    }>;
    deleteFile(fileKey: string): Promise<{
        message: string;
        fileKey: string;
    }>;
    generateDownloadUrl(fileKey: string): Promise<{
        downloadUrl: string;
        fileKey: string;
        expiresIn: number;
    }>;
    testUpload(file: Express.Multer.File): Promise<{
        fileKey: string;
        publicUrl: string;
        message: string;
    }>;
}
