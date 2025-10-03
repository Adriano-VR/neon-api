import { z } from 'zod';
export declare const CreateEventSchema: z.ZodObject<{
    origin: z.ZodOptional<z.ZodString>;
    type: z.ZodString;
    data: z.ZodOptional<z.ZodAny>;
    workspaceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: string;
    workspaceId?: string | undefined;
    data?: any;
    origin?: string | undefined;
}, {
    type: string;
    workspaceId?: string | undefined;
    data?: any;
    origin?: string | undefined;
}>;
declare const CreateEventDto_base: import("nestjs-zod").ZodDto<{
    type: string;
    workspaceId?: string | undefined;
    data?: any;
    origin?: string | undefined;
}, z.ZodObjectDef<{
    origin: z.ZodOptional<z.ZodString>;
    type: z.ZodString;
    data: z.ZodOptional<z.ZodAny>;
    workspaceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny>, {
    type: string;
    workspaceId?: string | undefined;
    data?: any;
    origin?: string | undefined;
}>;
export declare class CreateEventDto extends CreateEventDto_base {
}
export type CreateEventType = z.infer<typeof CreateEventSchema>;
export {};
