import { ProviderQuery } from 'src/types/infTypes';
import { ProviderService } from './provider.service';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';
export declare class ProviderController {
    private readonly providerService;
    constructor(providerService: ProviderService);
    findAll(query: ProviderQuery<'Provider'>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }[] | {
        data: import("@prisma/client").Provider[];
        count: number;
    }>;
    count(query: ProviderQuery<'Provider'>): Promise<{
        count: number;
    }>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
    create(createProviderDto: CreateProviderDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
    update(id: string, updateProviderDto: UpdateProviderDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
}
