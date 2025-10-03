import { Thread } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateThreadDto } from './dto/create-thread';
import { UpdateThreadDto } from './dto/update-thread';
export declare class ThreadService {
    private readonly threadRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(threadRepository: GenericRepositoryMethod<Thread>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createThreadDto: CreateThreadDto): Promise<Thread>;
    findAll(query: ModelQuery<'Thread'>): Promise<Thread[] | {
        data: Thread[];
        count: number;
    }>;
    findOne(id: string): Promise<Thread>;
    update(id: string, updateThreadDto: UpdateThreadDto): Promise<Thread>;
    remove(id: string): Promise<Thread>;
    hardDelete(id: string): Promise<Thread>;
    count(query?: ModelQuery<'Thread'>): Promise<number>;
    exists(where: any): Promise<boolean>;
}
