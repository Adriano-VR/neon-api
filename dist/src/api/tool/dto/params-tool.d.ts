import { z } from 'zod';
export declare const ToolIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const ToolSlugSchema: z.ZodObject<{
    slug: z.ZodString;
}, "strip", z.ZodTypeAny, {
    slug: string;
}, {
    slug: string;
}>;
declare const ToolIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class ToolIdDto extends ToolIdDto_base {
}
declare const ToolSlugDto_base: import("nestjs-zod").ZodDto<{
    slug: string;
}, z.ZodObjectDef<{
    slug: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    slug: string;
}>;
export declare class ToolSlugDto extends ToolSlugDto_base {
}
export type ToolIdType = z.infer<typeof ToolIdSchema>;
export type ToolSlugType = z.infer<typeof ToolSlugSchema>;
export {};
