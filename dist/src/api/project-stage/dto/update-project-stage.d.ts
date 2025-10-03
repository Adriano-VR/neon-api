import { z } from 'zod';
export declare const UpdateProjectStageSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodNumber>;
    projectId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    description?: string | undefined;
    projectId?: string | undefined;
    order?: number | undefined;
}, {
    name?: string | undefined;
    description?: string | undefined;
    projectId?: string | undefined;
    order?: number | undefined;
}>;
export type UpdateProjectStageDto = z.infer<typeof UpdateProjectStageSchema>;
