import { z } from 'zod';
export declare const CreateProjectStageSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodNumber>;
    projectId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    projectId: string;
    description?: string | undefined;
    order?: number | undefined;
}, {
    name: string;
    projectId: string;
    description?: string | undefined;
    order?: number | undefined;
}>;
export type CreateProjectStageDto = z.infer<typeof CreateProjectStageSchema>;
