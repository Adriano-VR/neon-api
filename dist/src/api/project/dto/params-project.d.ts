import { z } from 'zod';
export declare const ProjectIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const ProjectNameSchema: z.ZodObject<{
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
}, {
    name: string;
}>;
export type ProjectIdDto = z.infer<typeof ProjectIdSchema>;
export type ProjectNameDto = z.infer<typeof ProjectNameSchema>;
