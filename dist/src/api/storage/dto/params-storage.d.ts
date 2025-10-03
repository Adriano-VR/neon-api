import { z } from 'zod';
export declare const StorageIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
declare const StorageIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class StorageIdDto extends StorageIdDto_base {
}
export type StorageIdType = z.infer<typeof StorageIdSchema>;
export {};
