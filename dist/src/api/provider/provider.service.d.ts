import { Provider } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ProviderQuery } from 'src/types/infTypes';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';
export declare class ProviderService {
    private readonly providerRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(providerRepository: GenericRepositoryMethod<Provider>, queryParserService: QueryParserService, prisma: PrismaService);
    findAll(query: ProviderQuery<'Provider'>): Promise<Provider[] | {
        data: Provider[];
        count: number;
    }>;
    count(query?: ProviderQuery<'Provider'>): Promise<number>;
    findOne(id: string): Promise<Provider>;
    create(createProviderDto: CreateProviderDto): Promise<Provider>;
    update(id: string, updateProviderDto: UpdateProviderDto): Promise<Provider>;
    remove(id: string): Promise<Provider>;
}
