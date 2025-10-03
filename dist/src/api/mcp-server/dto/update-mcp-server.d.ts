import { z } from 'zod';
export declare const UpdateMcpServerSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    port: z.ZodOptional<z.ZodNumber>;
    protocol: z.ZodOptional<z.ZodEnum<["http", "https", "ws", "wss"]>>;
    version: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "CONNECTING", "ERROR", "maintenance"]>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    settings: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    isActive?: boolean | undefined;
    metadata?: Record<string, any> | undefined;
    description?: string | undefined;
    url?: string | undefined;
    version?: string | undefined;
    status?: "ACTIVE" | "INACTIVE" | "ERROR" | "CONNECTING" | "maintenance" | undefined;
    settings?: Record<string, any> | undefined;
    port?: number | undefined;
    protocol?: "http" | "ws" | "https" | "wss" | undefined;
}, {
    name?: string | undefined;
    isActive?: boolean | undefined;
    metadata?: Record<string, any> | undefined;
    description?: string | undefined;
    url?: string | undefined;
    version?: string | undefined;
    status?: "ACTIVE" | "INACTIVE" | "ERROR" | "CONNECTING" | "maintenance" | undefined;
    settings?: Record<string, any> | undefined;
    port?: number | undefined;
    protocol?: "http" | "ws" | "https" | "wss" | undefined;
}>;
export type UpdateMcpServerType = z.infer<typeof UpdateMcpServerSchema>;
