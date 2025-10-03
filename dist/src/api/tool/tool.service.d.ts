import { Tool } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateToolDto } from './dto/create-tool';
import { UpdateToolType } from './dto/update-tool';
export declare class ToolService {
    private readonly toolRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(toolRepository: GenericRepositoryMethod<Tool>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createToolDto: CreateToolDto, currentUserId: string): Promise<Tool>;
    findAll(query: ModelQuery<'Tool'>): Promise<Tool[] | {
        data: Tool[];
        count: number;
    }>;
    findOne(id: string): Promise<Tool>;
    findBySlug(slug: string): Promise<Tool>;
    findByAgent(agentId: string): Promise<Tool[]>;
    update(id: string, updateToolDto: UpdateToolType): Promise<Tool>;
    remove(id: string): Promise<Tool>;
    hardDelete(id: string): Promise<Tool>;
    count(query?: ModelQuery<'Tool'>): Promise<number>;
    exists(where: any): Promise<boolean>;
    toggleStatus(id: string): Promise<Tool>;
    findByType(type: string): Promise<Tool[]>;
    findActive(): Promise<Tool[]>;
}
