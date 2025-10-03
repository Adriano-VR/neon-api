import { z } from 'zod';
export declare const WorkspaceIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const WorkspaceSlugSchema: z.ZodObject<{
    slug: z.ZodString;
}, "strip", z.ZodTypeAny, {
    slug: string;
}, {
    slug: string;
}>;
export type WorkspaceIdDto = z.infer<typeof WorkspaceIdSchema>;
export type WorkspaceSlugDto = z.infer<typeof WorkspaceSlugSchema>;
