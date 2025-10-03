import { Workspace } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateWorkspaceDto } from './dto/create-workspace';
import { UpdateWorkspaceDto } from './dto/update-workspace';
export declare class WorkspacesService {
    private readonly workspaceRepository;
    private readonly queryParserService;
    constructor(workspaceRepository: GenericRepositoryMethod<Workspace>, queryParserService: QueryParserService);
    create(createWorkspaceDto: CreateWorkspaceDto, profileId?: string): Promise<Workspace>;
    findAll(query: ModelQuery<'Workspace'>): Promise<Workspace[] | {
        data: Workspace[];
        count: number;
    }>;
    findOne(id: string): Promise<Workspace>;
    findBySlug(slug: string): Promise<Workspace>;
    update(id: string, updateDto: UpdateWorkspaceDto, profileId?: string): Promise<Workspace>;
    remove(id: string): Promise<Workspace>;
    hardDelete(id: string): Promise<Workspace>;
    count(query?: ModelQuery<'Workspace'>): Promise<number>;
    exists(where: any): Promise<boolean>;
    setDefault(id: string, profileId: string): Promise<Workspace>;
}
