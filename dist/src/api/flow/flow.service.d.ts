import { Flow } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateFlowDto } from './dto/create-flow';
import { UpdateFlowType } from './dto/update-flow';
export declare class FlowService {
    private readonly flowRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(flowRepository: GenericRepositoryMethod<Flow>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createFlowDto: CreateFlowDto, currentUserId: string): Promise<Flow>;
    findAll(query: ModelQuery<'Flow'>): Promise<Flow[] | {
        data: Flow[];
        count: number;
    }>;
    findAllWithStats(query: ModelQuery<'Flow'>): Promise<(Flow & {
        _count: {
            nodes: number;
            edges: number;
            threads: number;
        };
    })[]>;
    findOne(id: string): Promise<Flow>;
    findOneWithNodesAndEdges(id: string): Promise<Flow & {
        nodes: any[];
        edges: any[];
    }>;
    update(id: string, updateFlowDto: UpdateFlowType): Promise<Flow>;
    private syncDefinitionWithNodesAndEdges;
    remove(id: string): Promise<Flow>;
    hardDelete(id: string): Promise<Flow>;
    count(query?: ModelQuery<'Flow'>): Promise<number>;
    exists(where: any): Promise<boolean>;
    getFlowStats(id: string): Promise<any>;
    toggleStatus(id: string): Promise<Flow>;
}
