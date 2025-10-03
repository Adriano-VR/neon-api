import { Storage } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateStorageDto } from './dto/create-storage';
import { UpdateStorageType } from './dto/update-storage';
export declare class StorageService {
    private readonly storageRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(storageRepository: GenericRepositoryMethod<Storage>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createStorageDto: CreateStorageDto, currentUserId: string): Promise<Storage>;
    findAll(query: ModelQuery<'Storage'>): Promise<Storage[] | {
        data: Storage[];
        count: number;
    }>;
    findOne(id: string): Promise<Storage>;
    update(id: string, updateStorageDto: UpdateStorageType): Promise<Storage>;
    remove(id: string): Promise<Storage>;
    hardDelete(id: string): Promise<Storage>;
    count(query?: ModelQuery<'Storage'>): Promise<number>;
    exists(where: any): Promise<boolean>;
}
