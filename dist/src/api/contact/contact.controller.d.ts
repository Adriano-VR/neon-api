import { ModelQuery } from 'src/types/infTypes';
import { ContactService } from './contact.service';
export declare class ContactController {
    private readonly contactService;
    constructor(contactService: ContactService);
    private handleValidationError;
    create(body: any, req: any): Promise<{
        id: string;
        name: string;
        email: string | null;
        phone: string | null;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        photoUrl: string | null;
    }>;
    findAll(query: ModelQuery<'Contact'>): Promise<{
        id: string;
        name: string;
        email: string | null;
        phone: string | null;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        photoUrl: string | null;
    }[] | {
        data: import("@prisma/client").Contact[];
        count: number;
    }>;
    count(query: ModelQuery<'Contact'>): Promise<{
        count: number;
    }>;
    findOne(params: any): Promise<{
        id: string;
        name: string;
        email: string | null;
        phone: string | null;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        photoUrl: string | null;
    }>;
    findDetails(params: any): Promise<any>;
    findByEmail(params: any): Promise<{
        id: string;
        name: string;
        email: string | null;
        phone: string | null;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        photoUrl: string | null;
    }>;
    update(params: any, body: any): Promise<{
        id: string;
        name: string;
        email: string | null;
        phone: string | null;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        photoUrl: string | null;
    }>;
    remove(params: any): Promise<{
        message: string;
    }>;
    hardDelete(params: any): Promise<{
        message: string;
    }>;
}
