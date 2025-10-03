import { Tag } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { ModelQuery } from 'src/types/infTypes';
export declare class TagService {
    private readonly tagRepository;
    constructor(tagRepository: GenericRepositoryMethod<Tag>);
    create(data: any): Promise<Tag>;
    findAll(query?: ModelQuery<'Tag'>): Promise<Tag[]>;
    count(query?: ModelQuery<'Tag'>): Promise<number>;
    findOne(id: string): Promise<Tag>;
    update(id: string, data: any): Promise<Tag>;
    remove(id: string): Promise<void>;
}
