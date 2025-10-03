import { z } from 'zod';
export declare const McpServerIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export type McpServerIdType = z.infer<typeof McpServerIdSchema>;
