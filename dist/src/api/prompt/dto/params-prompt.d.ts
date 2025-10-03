import { z } from 'zod';
export declare const PromptIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const PromptSlugSchema: z.ZodObject<{
    slug: z.ZodString;
}, "strip", z.ZodTypeAny, {
    slug: string;
}, {
    slug: string;
}>;
export type PromptIdDto = z.infer<typeof PromptIdSchema>;
export type PromptSlugDto = z.infer<typeof PromptSlugSchema>;
