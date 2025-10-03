import { Dialog } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateDialogDto } from './dto/create-dialog';
import { UpdateDialogDto } from './dto/update-dialog';
export declare class DialogService {
    private readonly dialogRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(dialogRepository: GenericRepositoryMethod<Dialog>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createDialogDto: CreateDialogDto): Promise<Dialog>;
    findAll(query: ModelQuery<'Dialog'>): Promise<Dialog[] | {
        data: Dialog[];
        count: number;
    }>;
    findOne(id: string): Promise<Dialog>;
    findByUuid(uuid: string): Promise<Dialog>;
    update(id: string, updateDialogDto: UpdateDialogDto): Promise<Dialog>;
    remove(id: string): Promise<Dialog>;
    hardDelete(id: string): Promise<Dialog>;
    count(query?: ModelQuery<'Dialog'>): Promise<number>;
    exists(where: any): Promise<boolean>;
    findByThreadId(threadId: string): Promise<Dialog[]>;
}
