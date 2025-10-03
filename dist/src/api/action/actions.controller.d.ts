import { ActionsService } from './actions.service';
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
export declare class ActionsController {
    private readonly actionsService;
    constructor(actionsService: ActionsService);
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
    findOne(uuid: string): Promise<{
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
    update(uuid: string, actionData: Partial<CreateActionData>): Promise<{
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
    remove(uuid: string): Promise<{
        data: null;
        message: string;
    }>;
}
export {};
