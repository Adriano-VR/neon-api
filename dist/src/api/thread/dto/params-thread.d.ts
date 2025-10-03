import { z } from 'zod';
export declare const ThreadIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const ThreadUuidSchema: z.ZodObject<{
    uuid: z.ZodString;
}, "strip", z.ZodTypeAny, {
    uuid: string;
}, {
    uuid: string;
}>;
declare const ThreadIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class ThreadIdDto extends ThreadIdDto_base {
}
declare const ThreadUuidDto_base: import("nestjs-zod").ZodDto<{
    uuid: string;
}, z.ZodObjectDef<{
    uuid: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    uuid: string;
}>;
export declare class ThreadUuidDto extends ThreadUuidDto_base {
}
export type ThreadIdType = z.infer<typeof ThreadIdSchema>;
export type ThreadUuidType = z.infer<typeof ThreadUuidSchema>;
export {};
