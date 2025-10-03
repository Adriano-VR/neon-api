import { z } from 'zod';
export declare const ProjectStageIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const ProjectStageNameSchema: z.ZodObject<{
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
}, {
    name: string;
}>;
export type ProjectStageIdDto = z.infer<typeof ProjectStageIdSchema>;
export type ProjectStageNameDto = z.infer<typeof ProjectStageNameSchema>;
