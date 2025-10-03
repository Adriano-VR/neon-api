import { z } from 'zod';
export declare const CreateThreadMemberSchema: z.ZodObject<{
    entity: z.ZodEnum<["USER", "CONTACT", "AGENT"]>;
    entityId: z.ZodString;
    threadId: z.ZodString;
    status: z.ZodDefault<z.ZodString>;
    metadata: z.ZodDefault<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    createdById: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    metadata: Record<string, any>;
    status: string;
    threadId: string;
    entity: "AGENT" | "CONTACT" | "USER";
    entityId: string;
    createdById?: string | undefined;
}, {
    threadId: string;
    entity: "AGENT" | "CONTACT" | "USER";
    entityId: string;
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    createdById?: string | undefined;
}>;
declare const CreateThreadMemberDto_base: import("nestjs-zod").ZodDto<{
    metadata: Record<string, any>;
    status: string;
    threadId: string;
    entity: "AGENT" | "CONTACT" | "USER";
    entityId: string;
    createdById?: string | undefined;
}, z.ZodObjectDef<{
    entity: z.ZodEnum<["USER", "CONTACT", "AGENT"]>;
    entityId: z.ZodString;
    threadId: z.ZodString;
    status: z.ZodDefault<z.ZodString>;
    metadata: z.ZodDefault<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    createdById: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny>, {
    threadId: string;
    entity: "AGENT" | "CONTACT" | "USER";
    entityId: string;
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    createdById?: string | undefined;
}>;
export declare class CreateThreadMemberDto extends CreateThreadMemberDto_base {
}
export type CreateThreadMemberType = z.infer<typeof CreateThreadMemberSchema>;
export {};
