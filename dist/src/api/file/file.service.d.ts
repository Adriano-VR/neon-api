import { File } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateFileDto } from './dto/create-file';
import { UpdateFileType } from './dto/update-file';
export declare class FileService {
    private readonly fileRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(fileRepository: GenericRepositoryMethod<File>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createFileDto: CreateFileDto, currentUserId: string): Promise<File>;
    findAll(query: ModelQuery<'File'>): Promise<File[] | {
        data: File[];
        count: number;
    }>;
    findOne(id: string): Promise<File>;
    findByStoreId(storeId: string, currentUserId: string): Promise<File[]>;
    update(id: string, updateFileDto: UpdateFileType): Promise<File>;
    remove(id: string): Promise<File>;
    hardDelete(id: string): Promise<File>;
    count(query?: ModelQuery<'File'>): Promise<number>;
    exists(where: any): Promise<boolean>;
}
