import { VectorFile } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateVectorFileDto } from './dto/create-vector-file';
import { UpdateVectorFileType } from './dto/update-vector-file';
export declare class VectorFileService {
    private readonly vectorFileRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(vectorFileRepository: GenericRepositoryMethod<VectorFile>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createVectorFileDto: CreateVectorFileDto, currentUserId: string): Promise<VectorFile>;
    findAll(query: ModelQuery<'VectorFile'>): Promise<VectorFile[] | {
        data: VectorFile[];
        count: number;
    }>;
    findOne(id: string): Promise<VectorFile>;
    findByStoreId(storeId: string, currentUserId: string): Promise<VectorFile[]>;
    update(id: string, updateVectorFileDto: UpdateVectorFileType): Promise<VectorFile>;
    remove(id: string): Promise<VectorFile>;
    hardDelete(id: string): Promise<VectorFile>;
    count(query?: ModelQuery<'VectorFile'>): Promise<number>;
    exists(where: any): Promise<boolean>;
}
