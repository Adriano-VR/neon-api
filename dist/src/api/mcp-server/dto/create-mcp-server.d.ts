import { z } from 'zod';
export declare const CreateMcpServerSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    port: z.ZodOptional<z.ZodNumber>;
    protocol: z.ZodDefault<z.ZodEnum<["http", "https", "ws", "wss"]>>;
    version: z.ZodOptional<z.ZodString>;
    settings: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    workspaceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    workspaceId: string;
    protocol: "http" | "ws" | "https" | "wss";
    metadata?: Record<string, any> | undefined;
    description?: string | undefined;
    url?: string | undefined;
    version?: string | undefined;
    settings?: Record<string, any> | undefined;
    port?: number | undefined;
}, {
    name: string;
    workspaceId: string;
    metadata?: Record<string, any> | undefined;
    description?: string | undefined;
    url?: string | undefined;
    version?: string | undefined;
    settings?: Record<string, any> | undefined;
    port?: number | undefined;
    protocol?: "http" | "ws" | "https" | "wss" | undefined;
}>;
export type CreateMcpServerType = z.infer<typeof CreateMcpServerSchema>;
