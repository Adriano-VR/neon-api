import { z } from 'zod';
export declare const CreatePromptSchema: z.ZodObject<{
    name: z.ZodString;
    title: z.ZodString;
    content: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    is_active: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    is_default: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    metadata: z.ZodDefault<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    workspace_id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    metadata: Record<string, any>;
    is_default: boolean;
    content: string;
    title: string;
    workspace_id: string;
    is_active: boolean;
    description?: string | undefined;
    category?: string | undefined;
}, {
    name: string;
    content: string;
    title: string;
    workspace_id: string;
    metadata?: Record<string, any> | undefined;
    description?: string | undefined;
    is_default?: boolean | undefined;
    category?: string | undefined;
    is_active?: boolean | undefined;
}>;
export type CreatePromptDto = z.infer<typeof CreatePromptSchema>;
