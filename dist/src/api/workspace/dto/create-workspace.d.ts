import { z } from 'zod';
export declare const CreateWorkspaceSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    is_default: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    settings: z.ZodDefault<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    owner_id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    is_default: boolean;
    settings: Record<string, any>;
    owner_id: string;
    description?: string | undefined;
}, {
    name: string;
    owner_id: string;
    description?: string | undefined;
    is_default?: boolean | undefined;
    settings?: Record<string, any> | undefined;
}>;
export declare class CreateWorkspaceDto {
    name: string;
    description?: string;
    is_default?: boolean;
    settings?: Record<string, any>;
    owner_id: string;
}
export type CreateWorkspaceType = z.infer<typeof CreateWorkspaceSchema>;
