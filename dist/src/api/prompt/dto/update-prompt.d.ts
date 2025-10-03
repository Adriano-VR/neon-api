import { z } from 'zod';
export declare const UpdatePromptSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
    content: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    is_active: z.ZodOptional<z.ZodBoolean>;
    is_default: z.ZodOptional<z.ZodBoolean>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    workspace_id: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    metadata?: Record<string, any> | undefined;
    slug?: string | undefined;
    description?: string | undefined;
    is_default?: boolean | undefined;
    content?: string | undefined;
    category?: string | undefined;
    title?: string | undefined;
    workspace_id?: string | undefined;
    is_active?: boolean | undefined;
}, {
    name?: string | undefined;
    metadata?: Record<string, any> | undefined;
    slug?: string | undefined;
    description?: string | undefined;
    is_default?: boolean | undefined;
    content?: string | undefined;
    category?: string | undefined;
    title?: string | undefined;
    workspace_id?: string | undefined;
    is_active?: boolean | undefined;
}>;
export type UpdatePromptDto = z.infer<typeof UpdatePromptSchema>;
