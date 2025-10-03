import { z } from 'zod';
export declare const CreateStorageSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodString;
    size: z.ZodNumber;
    workspaceId: z.ZodOptional<z.ZodString>;
    agentId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    description: string;
    size: number;
    workspaceId?: string | undefined;
    agentId?: string | undefined;
}, {
    name: string;
    description: string;
    size: number;
    workspaceId?: string | undefined;
    agentId?: string | undefined;
}>;
declare const CreateStorageDto_base: import("nestjs-zod").ZodDto<{
    name: string;
    description: string;
    size: number;
    workspaceId?: string | undefined;
    agentId?: string | undefined;
}, z.ZodObjectDef<{
    name: z.ZodString;
    description: z.ZodString;
    size: z.ZodNumber;
    workspaceId: z.ZodOptional<z.ZodString>;
    agentId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny>, {
    name: string;
    description: string;
    size: number;
    workspaceId?: string | undefined;
    agentId?: string | undefined;
}>;
export declare class CreateStorageDto extends CreateStorageDto_base {
}
export type CreateStorageType = z.infer<typeof CreateStorageSchema>;
export {};
