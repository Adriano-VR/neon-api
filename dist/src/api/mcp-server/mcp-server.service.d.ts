import { McpServer } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateMcpServerType } from './dto/create-mcp-server';
import { UpdateMcpServerType } from './dto/update-mcp-server';
export declare class McpServerService {
    private readonly mcpServerRepository;
    private readonly queryParserService;
    constructor(mcpServerRepository: GenericRepositoryMethod<McpServer>, queryParserService: QueryParserService);
    create(data: CreateMcpServerType, userId: string): Promise<McpServer>;
    findAll(query: ModelQuery<'McpServer'>): Promise<McpServer[] | {
        data: McpServer[];
        count: number;
    }>;
    findPublic(query: any): Promise<McpServer[]>;
    count(query: ModelQuery<'McpServer'>): Promise<{
        count: number;
    }>;
    findOne(id: string): Promise<McpServer>;
    update(id: string, data: UpdateMcpServerType): Promise<McpServer>;
    remove(id: string): Promise<void>;
    testConnection(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    activate(id: string): Promise<McpServer>;
    deactivate(id: string): Promise<McpServer>;
    private pingServer;
}
