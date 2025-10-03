import { Agent } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateAgentDto } from './dto/create-agent';
import { UpdateAgentType } from './dto/update-agent';
import { PlanLimitsService } from 'src/common/services/plan-limits.service';
export declare class AgentService {
    private readonly agentRepository;
    private readonly queryParserService;
    private readonly prisma;
    private readonly planLimitsService;
    constructor(agentRepository: GenericRepositoryMethod<Agent>, queryParserService: QueryParserService, prisma: PrismaService, planLimitsService: PlanLimitsService);
    private generateAgentInstructions;
    create(createAgentDto: CreateAgentDto, currentUserId: string): Promise<Agent>;
    findAll(query: ModelQuery<'Agent'>): Promise<Agent[] | {
        data: Agent[];
        count: number;
    }>;
    findPublic(query: any): Promise<Agent[]>;
    findOne(id: string): Promise<Agent>;
    findBySlug(slug: string): Promise<Agent>;
    update(id: string, updateAgentDto: UpdateAgentType): Promise<Agent>;
    remove(id: string): Promise<Agent>;
    hardDelete(id: string): Promise<Agent>;
    count(query?: ModelQuery<'Agent'>): Promise<number>;
    exists(where: any): Promise<boolean>;
    toggleStatus(id: string): Promise<Agent>;
    addSubagent(agentId: string, subagentId: string): Promise<Agent>;
    removeSubagent(agentId: string, subagentId: string): Promise<Agent>;
    getSubagents(agentId: string): Promise<Agent[]>;
}
