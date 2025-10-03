import { z } from 'zod';
export declare const UpdateDialogSchema: z.ZodObject<{
    threadId: z.ZodOptional<z.ZodString>;
    sessionId: z.ZodOptional<z.ZodString>;
    sender: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    destination: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    content: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    timestamp: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodDate]>;
    credentialId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    metadata?: Record<string, any> | undefined;
    timestamp?: string | Date | undefined;
    content?: Record<string, any> | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: Record<string, any> | undefined;
    destination?: Record<string, any> | undefined;
    credentialId?: string | undefined;
}, {
    metadata?: Record<string, any> | undefined;
    timestamp?: string | Date | undefined;
    content?: Record<string, any> | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: Record<string, any> | undefined;
    destination?: Record<string, any> | undefined;
    credentialId?: string | undefined;
}>;
declare const UpdateDialogDto_base: import("nestjs-zod").ZodDto<{
    metadata?: Record<string, any> | undefined;
    timestamp?: string | Date | undefined;
    content?: Record<string, any> | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: Record<string, any> | undefined;
    destination?: Record<string, any> | undefined;
    credentialId?: string | undefined;
}, z.ZodObjectDef<{
    threadId: z.ZodOptional<z.ZodString>;
    sessionId: z.ZodOptional<z.ZodString>;
    sender: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    destination: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    content: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    timestamp: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodDate]>;
    credentialId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny>, {
    metadata?: Record<string, any> | undefined;
    timestamp?: string | Date | undefined;
    content?: Record<string, any> | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: Record<string, any> | undefined;
    destination?: Record<string, any> | undefined;
    credentialId?: string | undefined;
}>;
export declare class UpdateDialogDto extends UpdateDialogDto_base {
}
export type UpdateDialogType = z.infer<typeof UpdateDialogSchema>;
export {};
