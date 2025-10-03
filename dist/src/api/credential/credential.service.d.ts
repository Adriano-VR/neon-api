import { Credential, Prisma } from '@prisma/client';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
import { WuzapiAdminService } from '../app/whatsapp-web/wuzapi';
import { CreateCredentialDto } from './dto/create-credential';
import { UpdateCredentialDto } from './dto/update-credential';
export interface CredentialWithWorkspace extends Prisma.CredentialGetPayload<{
    include: {
        workspace: true;
        agent: true;
    };
}> {
    settings: {
        id: string;
        token: string;
        number: string;
    };
}
export declare class CredentialService {
    private readonly credentialRepository;
    private readonly queryParserService;
    private readonly wuzapiAdminService;
    constructor(credentialRepository: GenericRepositoryMethod<Credential>, queryParserService: QueryParserService, wuzapiAdminService: WuzapiAdminService);
    create(createDto: CreateCredentialDto): Promise<Credential>;
    findAll(query: ModelQuery<'Credential'>): Promise<Credential[] | {
        data: Credential[];
        count: number;
    }>;
    count(query: ModelQuery<'Credential'>): Promise<number>;
    findOne(id: string): Promise<Credential>;
    findByUuid(uuid: string): Promise<Credential>;
    update(id: string, updateDto: UpdateCredentialDto, include?: any): Promise<Credential>;
    remove(id: string): Promise<void>;
    hardDelete(id: string): Promise<Credential>;
    findByWuzapiToken(wuzapiToken: string): Promise<CredentialWithWorkspace | null>;
}
