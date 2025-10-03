import { z } from 'zod';
export declare const UpdateEventSchema: z.ZodObject<{
    origin: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodAny>;
    workspaceId: z.ZodOptional<z.ZodString>;
}, "passthrough", z.ZodTypeAny, z.objectOutputType<{
    origin: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodAny>;
    workspaceId: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">, z.objectInputType<{
    origin: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodAny>;
    workspaceId: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">>;
export type UpdateEventType = z.infer<typeof UpdateEventSchema>;
