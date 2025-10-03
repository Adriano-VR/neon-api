import { z } from 'zod';
export declare const AgentIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const AgentSlugSchema: z.ZodObject<{
    slug: z.ZodString;
}, "strip", z.ZodTypeAny, {
    slug: string;
}, {
    slug: string;
}>;
declare const AgentIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class AgentIdDto extends AgentIdDto_base {
}
declare const AgentSlugDto_base: import("nestjs-zod").ZodDto<{
    slug: string;
}, z.ZodObjectDef<{
    slug: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    slug: string;
}>;
export declare class AgentSlugDto extends AgentSlugDto_base {
}
export type AgentIdType = z.infer<typeof AgentIdSchema>;
export type AgentSlugType = z.infer<typeof AgentSlugSchema>;
export {};
