import { Prompt } from 'prisma/types';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreatePromptDto } from './dto/create-prompt';
import { UpdatePromptDto } from './dto/update-prompt';
export declare class PromptService {
    private readonly promptRepository;
    private readonly queryParserService;
    constructor(promptRepository: GenericRepositoryMethod<Prompt>, queryParserService: QueryParserService);
    create(createPromptDto: CreatePromptDto): Promise<Prompt>;
    findAll(query: ModelQuery<'Prompt'>): Promise<Prompt[] | {
        data: Prompt[];
        count: number;
    }>;
    count(query: ModelQuery<'Prompt'>): Promise<number>;
    findOne(id: string): Promise<Prompt>;
    findBySlug(slug: string): Promise<Prompt>;
    update(id: string, updatePromptDto: UpdatePromptDto): Promise<Prompt>;
    remove(id: string): Promise<void>;
    hardDelete(id: string): Promise<void>;
}
