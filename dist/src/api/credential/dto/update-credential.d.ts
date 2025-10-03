import { z } from 'zod';
export declare const UpdateCredentialSchema: z.ZodObject<{
    flowId: z.ZodOptional<z.ZodString>;
    appId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["default"]>>;
    name: z.ZodOptional<z.ZodString>;
    credencias: z.ZodOptional<z.ZodAny>;
    provider: z.ZodOptional<z.ZodString>;
    workspaceId: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodAny>;
    agentId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    settings: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    workspaceId?: string | undefined;
    type?: "default" | undefined;
    status?: string | undefined;
    settings?: any;
    data?: any;
    agentId?: string | null | undefined;
    provider?: string | undefined;
    appId?: string | undefined;
    flowId?: string | undefined;
    credencias?: any;
}, {
    name?: string | undefined;
    workspaceId?: string | undefined;
    type?: "default" | undefined;
    status?: string | undefined;
    settings?: any;
    data?: any;
    agentId?: string | null | undefined;
    provider?: string | undefined;
    appId?: string | undefined;
    flowId?: string | undefined;
    credencias?: any;
}>;
declare const UpdateCredentialDto_base: import("nestjs-zod").ZodDto<{
    name?: string | undefined;
    workspaceId?: string | undefined;
    type?: "default" | undefined;
    status?: string | undefined;
    settings?: any;
    data?: any;
    agentId?: string | null | undefined;
    provider?: string | undefined;
    appId?: string | undefined;
    flowId?: string | undefined;
    credencias?: any;
}, z.ZodObjectDef<{
    flowId: z.ZodOptional<z.ZodString>;
    appId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["default"]>>;
    name: z.ZodOptional<z.ZodString>;
    credencias: z.ZodOptional<z.ZodAny>;
    provider: z.ZodOptional<z.ZodString>;
    workspaceId: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodAny>;
    agentId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    settings: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny>, {
    name?: string | undefined;
    workspaceId?: string | undefined;
    type?: "default" | undefined;
    status?: string | undefined;
    settings?: any;
    data?: any;
    agentId?: string | null | undefined;
    provider?: string | undefined;
    appId?: string | undefined;
    flowId?: string | undefined;
    credencias?: any;
}>;
export declare class UpdateCredentialDto extends UpdateCredentialDto_base {
}
export type UpdateCredentialType = z.infer<typeof UpdateCredentialSchema>;
export {};
