import { z } from 'zod';
export declare const CreateAgentSchema: z.ZodObject<{
    name: z.ZodString;
    instructions: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    modelId: z.ZodString;
    workspaceId: z.ZodOptional<z.ZodString>;
    is_published: z.ZodOptional<z.ZodBoolean>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "PENDING"]>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    modelId: string;
    workspaceId?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "INACTIVE" | undefined;
    instructions?: string | undefined;
    category?: string | undefined;
    is_published?: boolean | undefined;
}, {
    name: string;
    modelId: string;
    workspaceId?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "INACTIVE" | undefined;
    instructions?: string | undefined;
    category?: string | undefined;
    is_published?: boolean | undefined;
}>;
declare const CreateAgentDto_base: import("nestjs-zod").ZodDto<{
    name: string;
    modelId: string;
    workspaceId?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "INACTIVE" | undefined;
    instructions?: string | undefined;
    category?: string | undefined;
    is_published?: boolean | undefined;
}, z.ZodObjectDef<{
    name: z.ZodString;
    instructions: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    modelId: z.ZodString;
    workspaceId: z.ZodOptional<z.ZodString>;
    is_published: z.ZodOptional<z.ZodBoolean>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "PENDING"]>>;
}, "strip", z.ZodTypeAny>, {
    name: string;
    modelId: string;
    workspaceId?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "INACTIVE" | undefined;
    instructions?: string | undefined;
    category?: string | undefined;
    is_published?: boolean | undefined;
}>;
export declare class CreateAgentDto extends CreateAgentDto_base {
}
export type CreateAgentType = z.infer<typeof CreateAgentSchema>;
export {};
