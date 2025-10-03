import { z } from 'zod';
export declare const DialogIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const DialogUuidSchema: z.ZodObject<{
    uuid: z.ZodString;
}, "strip", z.ZodTypeAny, {
    uuid: string;
}, {
    uuid: string;
}>;
declare const DialogIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class DialogIdDto extends DialogIdDto_base {
}
declare const DialogUuidDto_base: import("nestjs-zod").ZodDto<{
    uuid: string;
}, z.ZodObjectDef<{
    uuid: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    uuid: string;
}>;
export declare class DialogUuidDto extends DialogUuidDto_base {
}
export type DialogIdType = z.infer<typeof DialogIdSchema>;
export type DialogUuidType = z.infer<typeof DialogUuidSchema>;
export {};
