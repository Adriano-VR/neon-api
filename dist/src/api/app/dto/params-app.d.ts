import { z } from 'zod';
export declare const AppIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const AppSlugSchema: z.ZodObject<{
    slug: z.ZodString;
}, "strip", z.ZodTypeAny, {
    slug: string;
}, {
    slug: string;
}>;
export type AppIdDto = z.infer<typeof AppIdSchema>;
export type AppSlugDto = z.infer<typeof AppSlugSchema>;
