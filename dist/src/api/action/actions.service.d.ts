import { PrismaService } from '../../prisma/prisma.service';
interface CreateActionData {
    id: string;
    name: string;
    type: string;
    category: string;
    icon: string;
    color: string;
    label: string;
    input?: any;
    output?: any;
    config?: any;
    messageType: string;
    stop: boolean;
    app_id: string;
}
export declare class ActionsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        data: {
            id: string;
            name: string;
            type: string;
            category: string;
            subcategory: string;
            icon: string;
            color: string;
            label: string;
            input: import("@prisma/client/runtime/library").JsonValue;
            output: import("@prisma/client/runtime/library").JsonValue;
            config: import("@prisma/client/runtime/library").JsonValue;
            messageType: string;
            stop: boolean;
            created_at: string;
            updated_at: string;
        }[];
        message: string;
    }>;
    findOne(id: string): Promise<{
        data: {
            id: string;
            name: string;
            type: string;
            category: string;
            subcategory: string;
            icon: string;
            color: string;
            label: string;
            input: import("@prisma/client/runtime/library").JsonValue;
            output: import("@prisma/client/runtime/library").JsonValue;
            config: import("@prisma/client/runtime/library").JsonValue;
            messageType: string;
            stop: boolean;
            created_at: string;
            updated_at: string;
        };
        message: string;
    }>;
    create(actionData: CreateActionData): Promise<{
        data: {
            id: string;
            name: string;
            type: string;
            category: string;
            subcategory: string;
            icon: string;
            color: string;
            label: string;
            input: import("@prisma/client/runtime/library").JsonValue;
            output: import("@prisma/client/runtime/library").JsonValue;
            config: import("@prisma/client/runtime/library").JsonValue;
            messageType: string;
            stop: boolean;
            created_at: string;
            updated_at: string;
        };
        message: string;
    }>;
    update(id: string, actionData: Partial<CreateActionData>): Promise<{
        data: {
            id: string;
            name: string;
            type: string;
            category: string;
            subcategory: string;
            icon: string;
            color: string;
            label: string;
            input: import("@prisma/client/runtime/library").JsonValue;
            output: import("@prisma/client/runtime/library").JsonValue;
            config: import("@prisma/client/runtime/library").JsonValue;
            messageType: string;
            stop: boolean;
            created_at: string;
            updated_at: string;
        };
        message: string;
    }>;
    remove(id: string): Promise<{
        data: null;
        message: string;
    }>;
}
export {};
