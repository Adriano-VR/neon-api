import { z } from 'zod';
export declare const RawContactIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const RawContactEmailSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
}, {
    email: string;
}>;
declare const RawContactIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class RawContactIdDto extends RawContactIdDto_base {
}
declare const RawContactEmailDto_base: import("nestjs-zod").ZodDto<{
    email: string;
}, z.ZodObjectDef<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    email: string;
}>;
export declare class RawContactEmailDto extends RawContactEmailDto_base {
}
export type RawContactIdType = z.infer<typeof RawContactIdSchema>;
export type RawContactEmailType = z.infer<typeof RawContactEmailSchema>;
export {};
