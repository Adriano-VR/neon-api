import { ProjectStage } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateProjectStageDto } from './dto/create-project-stage';
import { UpdateProjectStageDto } from './dto/update-project-stage';
export declare class ProjectStageService {
    private readonly projectStageRepository;
    private readonly queryParserService;
    constructor(projectStageRepository: GenericRepositoryMethod<ProjectStage>, queryParserService: QueryParserService);
    create(createProjectStageDto: CreateProjectStageDto): Promise<ProjectStage>;
    findAll(query: ModelQuery<'ProjectStage'>): Promise<ProjectStage[] | {
        data: ProjectStage[];
        count: number;
    }>;
    count(query: ModelQuery<'ProjectStage'>): Promise<number>;
    findOne(id: string): Promise<ProjectStage>;
    findByName(name: string): Promise<ProjectStage>;
    update(id: string, updateProjectStageDto: UpdateProjectStageDto): Promise<ProjectStage>;
    remove(id: string): Promise<void>;
}
