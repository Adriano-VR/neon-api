import { z } from 'zod';
export declare const UpdateWorkspaceSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    is_default: z.ZodOptional<z.ZodBoolean>;
    settings: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    slug: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    slug?: string | undefined;
    description?: string | undefined;
    is_default?: boolean | undefined;
    settings?: Record<string, any> | undefined;
}, {
    name?: string | undefined;
    slug?: string | undefined;
    description?: string | undefined;
    is_default?: boolean | undefined;
    settings?: Record<string, any> | undefined;
}>;
export declare class UpdateWorkspaceDto {
    name?: string;
    description?: string;
    is_default?: boolean;
    settings?: Record<string, any>;
    slug?: string;
}
export type UpdateWorkspaceType = z.infer<typeof UpdateWorkspaceSchema>;
