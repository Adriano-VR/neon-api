import { z } from 'zod';
export declare const InitStreamingSchema: z.ZodObject<{
    userId: z.ZodString;
    agentId: z.ZodString;
    threadId: z.ZodOptional<z.ZodString>;
    message: z.ZodAny;
    isWidget: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    agentId: string;
    userId: string;
    isWidget: boolean;
    message?: any;
    threadId?: string | undefined;
}, {
    agentId: string;
    userId: string;
    message?: any;
    threadId?: string | undefined;
    isWidget?: boolean | undefined;
}>;
declare const InitStreamingDto_base: import("nestjs-zod").ZodDto<{
    agentId: string;
    userId: string;
    isWidget: boolean;
    message?: any;
    threadId?: string | undefined;
}, z.ZodObjectDef<{
    userId: z.ZodString;
    agentId: z.ZodString;
    threadId: z.ZodOptional<z.ZodString>;
    message: z.ZodAny;
    isWidget: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny>, {
    agentId: string;
    userId: string;
    message?: any;
    threadId?: string | undefined;
    isWidget?: boolean | undefined;
}>;
export declare class InitStreamingDto extends InitStreamingDto_base {
}
export type InitStreamingType = z.infer<typeof InitStreamingSchema>;
export {};
