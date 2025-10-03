import { z } from 'zod';
export declare const FlowIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
declare const FlowIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class FlowIdDto extends FlowIdDto_base {
}
export type FlowIdType = z.infer<typeof FlowIdSchema>;
export {};
