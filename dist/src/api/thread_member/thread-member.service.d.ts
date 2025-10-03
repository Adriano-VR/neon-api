import { Prisma } from '@prisma/client';
import { ThreadMember } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateThreadMemberDto } from './dto/create-thread-member';
import { UpdateThreadMemberDto } from './dto/update-thread-member';
export declare class ThreadMemberService {
    private readonly threadMemberRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(threadMemberRepository: GenericRepositoryMethod<ThreadMember>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createThreadMemberDto: CreateThreadMemberDto, currentUserId?: string): Promise<ThreadMember>;
    findAll(query: ModelQuery<'ThreadMember'>): Promise<ThreadMember[] | {
        data: ThreadMember[];
        count: number;
    }>;
    findOne(id: string): Promise<ThreadMember>;
    findByThread(threadId: string): Promise<ThreadMember[]>;
    findByEntity(entity: string, entityId: string): Promise<Prisma.ThreadMemberGetPayload<{
        include: {
            createdBy: true;
            thread: true;
        };
    }>[]>;
    update(id: string, updateThreadMemberDto: UpdateThreadMemberDto): Promise<ThreadMember>;
    remove(id: string): Promise<ThreadMember>;
    hardDelete(id: string): Promise<ThreadMember>;
    count(query?: ModelQuery<'ThreadMember'>): Promise<number>;
    exists(where: any): Promise<boolean>;
    private validateEntityExists;
}
