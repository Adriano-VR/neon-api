import { z } from 'zod';
export declare const UpdateThreadMemberSchema: z.ZodObject<{
    entity: z.ZodOptional<z.ZodEnum<["USER", "CONTACT", "AGENT"]>>;
    entityId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    createdById: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    createdById?: string | undefined;
    entity?: "AGENT" | "CONTACT" | "USER" | undefined;
    entityId?: string | undefined;
}, {
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    createdById?: string | undefined;
    entity?: "AGENT" | "CONTACT" | "USER" | undefined;
    entityId?: string | undefined;
}>;
declare const UpdateThreadMemberDto_base: import("nestjs-zod").ZodDto<{
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    createdById?: string | undefined;
    entity?: "AGENT" | "CONTACT" | "USER" | undefined;
    entityId?: string | undefined;
}, z.ZodObjectDef<{
    entity: z.ZodOptional<z.ZodEnum<["USER", "CONTACT", "AGENT"]>>;
    entityId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    createdById: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny>, {
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    createdById?: string | undefined;
    entity?: "AGENT" | "CONTACT" | "USER" | undefined;
    entityId?: string | undefined;
}>;
export declare class UpdateThreadMemberDto extends UpdateThreadMemberDto_base {
}
export type UpdateThreadMemberType = z.infer<typeof UpdateThreadMemberSchema>;
export {};
