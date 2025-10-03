import { Model } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
export declare class ModelService {
    private readonly modelRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(modelRepository: GenericRepositoryMethod<Model>, queryParserService: QueryParserService, prisma: PrismaService);
    findAll(query: ModelQuery<'Model'>): Promise<Model[] | {
        data: Model[];
        count: number;
    }>;
    count(query?: ModelQuery<'Model'>): Promise<number>;
}
