import { ModelQuery } from 'src/types/infTypes';
import { AppsService } from './app.service';
import { CreateAppDto } from './dto/create-app';
import { AppIdDto, AppSlugDto } from './dto/params-app';
import { UpdateAppDto } from './dto/update-app';
export declare class AppsController {
    private readonly appsService;
    constructor(appsService: AppsService);
    create(createDto: CreateAppDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.AppType;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
    findAll(query: ModelQuery<'App'>): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.AppType;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }[] | {
        data: import("@prisma/client").App[];
        count: number;
    }>;
    count(query: ModelQuery<'App'>): Promise<{
        count: number;
    }>;
    findOne(params: AppIdDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.AppType;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
    findBySlug(params: AppSlugDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.AppType;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
    update(params: AppIdDto, updateDto: UpdateAppDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        type: import("@prisma/client").$Enums.AppType;
        slug: string;
        description: string | null;
        settings: import("@prisma/client/runtime/library").JsonValue;
        icon: string;
        color: string;
    }>;
    remove(params: AppIdDto): Promise<{
        message: string;
    }>;
    hardDelete(params: AppIdDto): Promise<{
        message: string;
    }>;
}
