import { App } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateAppDto } from './dto/create-app';
import { UpdateAppDto } from './dto/update-app';
export declare class AppsService {
    private readonly appRepository;
    private readonly queryParserService;
    constructor(appRepository: GenericRepositoryMethod<App>, queryParserService: QueryParserService);
    create(createDto: CreateAppDto): Promise<App>;
    findAll(query: ModelQuery<'App'>): Promise<App[] | {
        data: App[];
        count: number;
    }>;
    count(query: ModelQuery<'App'>): Promise<number>;
    findOne(id: string): Promise<App>;
    findBySlug(slug: string): Promise<App>;
    update(id: string, updateDto: UpdateAppDto): Promise<App>;
    remove(id: string): Promise<void>;
    hardDelete(id: string): Promise<void>;
}
