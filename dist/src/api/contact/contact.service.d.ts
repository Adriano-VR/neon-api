import { Contact } from 'prisma/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { CreateContactDto } from './dto/create-contact';
import { UpdateContactDto } from './dto/update-contact';
export declare class ContactService {
    private readonly contactRepository;
    private readonly queryParserService;
    private readonly prisma;
    constructor(contactRepository: GenericRepositoryMethod<Contact>, queryParserService: QueryParserService, prisma: PrismaService);
    create(createContactDto: CreateContactDto): Promise<Contact>;
    findAll(query: ModelQuery<'Contact'>): Promise<Contact[] | {
        data: Contact[];
        count: number;
    }>;
    findOne(id: string): Promise<Contact>;
    findByEmail(email: string): Promise<Contact>;
    update(id: string, updateContactDto: UpdateContactDto): Promise<Contact>;
    remove(id: string): Promise<Contact>;
    hardDelete(id: string): Promise<Contact>;
    count(query?: ModelQuery<'Contact'>): Promise<number>;
    findDetails(id: string): Promise<any>;
    exists(where: any): Promise<boolean>;
    findByPhone(phone: string, workspaceId: string): Promise<Contact | null>;
}
