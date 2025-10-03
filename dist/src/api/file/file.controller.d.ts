import { File } from 'prisma/types';
import { ModelQuery } from 'src/types/infTypes';
import { CreateFileDto } from './dto/create-file';
import { FileIdDto } from './dto/params-file';
import { UpdateFileType } from './dto/update-file';
import { FileService } from './file.service';
export declare class FileController {
    private readonly fileService;
    constructor(fileService: FileService);
    private handleValidationError;
    create(createFileDto: CreateFileDto, currentUserId: string): Promise<File>;
    findAll(query: ModelQuery<'File'>): Promise<File[] | {
        data: File[];
        count: number;
    }>;
    findByStoreId(storeId: string, currentUserId: string): Promise<File[]>;
    findOne(params: FileIdDto): Promise<File>;
    update(params: FileIdDto, updateFileDto: UpdateFileType): Promise<File>;
    remove(params: any): Promise<File>;
    hardDelete(params: FileIdDto): Promise<File>;
    count(query: ModelQuery<'File'>): Promise<{
        count: number;
    }>;
}
