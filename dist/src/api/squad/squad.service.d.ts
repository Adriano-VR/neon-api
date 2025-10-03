import { PrismaService } from '../../prisma/prisma.service';
import { CreateSquadDto } from './dto/create-squad.dto';
import { UpdateSquadDto } from './dto/update-squad.dto';
import { Squad } from '@prisma/client';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { ModelQuery } from '../../types/infTypes';
import { PlanLimitsService } from '../../common/services/plan-limits.service';
export declare class SquadService {
    private readonly prisma;
    private readonly queryParserService;
    private readonly planLimitsService;
    constructor(prisma: PrismaService, queryParserService: QueryParserService, planLimitsService: PlanLimitsService);
    create(createSquadDto: CreateSquadDto, userId: string): Promise<Squad>;
    findAll(query?: ModelQuery<'Squad'>): Promise<Squad[] | {
        data: Squad[];
        count: number;
    }>;
    findPublic(query: any): Promise<Squad[]>;
    findAllByWorkspace(workspaceId: string): Promise<Squad[]>;
    findOne(id: string, userId: string): Promise<Squad>;
    update(id: string, updateSquadDto: UpdateSquadDto, userId: string): Promise<Squad>;
    remove(id: string, userId: string): Promise<void>;
    addAgents(id: string, agentIds: string[], userId: string): Promise<Squad>;
    removeAgent(id: string, agentId: string, userId: string): Promise<Squad>;
    getAvailableAgents(workspaceId: string, userId: string): Promise<any[]>;
    getAvailableModels(): Promise<any[]>;
}
