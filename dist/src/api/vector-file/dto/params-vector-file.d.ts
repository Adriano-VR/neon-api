import { z } from 'zod';
export declare const VectorFileIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
declare const VectorFileIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class VectorFileIdDto extends VectorFileIdDto_base {
}
export type VectorFileIdType = z.infer<typeof VectorFileIdSchema>;
export {};
