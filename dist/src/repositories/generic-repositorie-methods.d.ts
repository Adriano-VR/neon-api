import { Prisma, PrismaClient, VectorFile } from '@prisma/client';
import { ModelQuery } from 'src/types/infTypes';
export type FindWithQueryResult<T> = T[] | {
    data: T[];
    count: number;
};
export declare abstract class GenericRepositoryMethod<T> {
    abstract findWithQuery(query: any): Promise<FindWithQueryResult<T>>;
    abstract create(data: any): Promise<T>;
    abstract update(id: string, data: any, include?: any): Promise<T>;
    abstract delete(id: string): Promise<T>;
    abstract hardDelete(id: string): Promise<T>;
    abstract findAll(): Promise<T[]>;
    abstract findById(id: string): Promise<T | null>;
    abstract findOne(where: any): Promise<T | null>;
    abstract findMany(where?: any): Promise<T[]>;
    abstract exists(where: any): Promise<boolean>;
    abstract createMany(data: any[]): Promise<T[]>;
    abstract updateMany(where: any, data: any): Promise<any>;
    abstract deleteMany(where: any): Promise<any>;
    abstract count(query?: any): Promise<number>;
    abstract makeSlug(name: string): string;
    abstract findBySlug(slug: string): Promise<T | null>;
    abstract createVectorFile(data: any): Promise<VectorFile>;
}
export declare abstract class PrismaGenericRepository<T, Q extends Prisma.ModelName> extends GenericRepositoryMethod<T> {
    protected abstract entityName: string;
    protected abstract defaultInclude?: any;
    protected abstract prisma: PrismaClient;
    private processRelationsForCreate;
    private buildFindWithQuery;
    private convertNumericValues;
    protected buildCountQuery(query: any): any;
    findWithQuery(query: ModelQuery<Q>): Promise<FindWithQueryResult<T>>;
    count(query?: ModelQuery<Q>): Promise<number>;
    create(data: any): Promise<T>;
    createVectorFile(data: any): Promise<VectorFile>;
    update(id: string, data: any, include?: any): Promise<T>;
    delete(id: string): Promise<T>;
    hardDelete(id: string): Promise<T>;
    findAll(): Promise<T[]>;
    findById(id: string): Promise<T | null>;
    findOne(where: any, query?: any): Promise<T | null>;
    findMany(where?: any): Promise<T[]>;
    exists(where: any): Promise<boolean>;
    createMany(data: any[]): Promise<T[]>;
    updateMany(where: any, data: any): Promise<any>;
    deleteMany(where: any): Promise<any>;
    findByUsername(username: string): Promise<T | null>;
    makeSlug(name: string): string;
    findBySlug(slug: string): Promise<T | null>;
}
