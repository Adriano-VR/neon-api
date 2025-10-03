import { Project } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateProjectDto } from './dto/create-project';
import { UpdateProjectDto } from './dto/update-project';
export declare class ProjectService {
    private readonly projectRepository;
    private readonly queryParserService;
    constructor(projectRepository: GenericRepositoryMethod<Project>, queryParserService: QueryParserService);
    create(createProjectDto: CreateProjectDto): Promise<Project>;
    findAll(query: ModelQuery<'Project'>): Promise<Project[] | {
        data: Project[];
        count: number;
    }>;
    count(query: ModelQuery<'Project'>): Promise<number>;
    findOne(id: string): Promise<Project>;
    findByName(name: string): Promise<Project>;
    update(id: string, updateProjectDto: UpdateProjectDto): Promise<Project>;
    remove(id: string): Promise<void>;
}
