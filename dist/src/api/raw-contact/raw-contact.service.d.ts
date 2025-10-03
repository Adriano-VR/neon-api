import { RawContact } from 'prisma/types';
import { ModelQuery } from 'src/types/infTypes';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { GenericRepositoryMethod } from '../../repositories/generic-repositorie-methods';
import { CreateRawContactDto } from './dto/create-raw-contact';
import { UpdateRawContactType } from './dto/update-raw-contact';
export declare class RawContactService {
    private readonly rawContactRepository;
    private readonly queryParserService;
    private readonly prisma;
    private readonly logger;
    constructor(rawContactRepository: GenericRepositoryMethod<RawContact>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createRawContactDto: CreateRawContactDto, currentUserId: string): Promise<RawContact>;
    findAll(query: ModelQuery<'RawContact'>): Promise<RawContact[] | {
        data: RawContact[];
        count: number;
    }>;
    findOne(id: string): Promise<RawContact>;
    findByEmail(email: string): Promise<RawContact>;
    update(id: string, updateRawContactDto: UpdateRawContactType): Promise<RawContact>;
    remove(id: string): Promise<RawContact>;
    hardDelete(id: string): Promise<RawContact>;
    count(query?: ModelQuery<'RawContact'>): Promise<number>;
    exists(where: any): Promise<boolean>;
}
