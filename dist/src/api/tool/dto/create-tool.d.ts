import { z } from 'zod';
export declare const CreateToolSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["SEARCH", "SOCIAL", "WEBSCRAPER", "DATA", "LOCAL", "MODELS", "OTHER"]>>;
    config: z.ZodDefault<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    isActive: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    agentId: z.ZodString;
    toolSource: z.ZodDefault<z.ZodOptional<z.ZodEnum<["agno", "custom", "mcp"]>>>;
    sourceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    isActive: boolean;
    agentId: string;
    config: Record<string, any>;
    toolSource: "custom" | "agno" | "mcp";
    type?: "SEARCH" | "SOCIAL" | "WEBSCRAPER" | "DATA" | "LOCAL" | "MODELS" | "OTHER" | undefined;
    description?: string | undefined;
    sourceId?: string | undefined;
}, {
    name: string;
    agentId: string;
    type?: "SEARCH" | "SOCIAL" | "WEBSCRAPER" | "DATA" | "LOCAL" | "MODELS" | "OTHER" | undefined;
    isActive?: boolean | undefined;
    description?: string | undefined;
    config?: Record<string, any> | undefined;
    sourceId?: string | undefined;
    toolSource?: "custom" | "agno" | "mcp" | undefined;
}>;
declare const CreateToolDto_base: import("nestjs-zod").ZodDto<{
    name: string;
    isActive: boolean;
    agentId: string;
    config: Record<string, any>;
    toolSource: "custom" | "agno" | "mcp";
    type?: "SEARCH" | "SOCIAL" | "WEBSCRAPER" | "DATA" | "LOCAL" | "MODELS" | "OTHER" | undefined;
    description?: string | undefined;
    sourceId?: string | undefined;
}, z.ZodObjectDef<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["SEARCH", "SOCIAL", "WEBSCRAPER", "DATA", "LOCAL", "MODELS", "OTHER"]>>;
    config: z.ZodDefault<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    isActive: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    agentId: z.ZodString;
    toolSource: z.ZodDefault<z.ZodOptional<z.ZodEnum<["agno", "custom", "mcp"]>>>;
    sourceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny>, {
    name: string;
    agentId: string;
    type?: "SEARCH" | "SOCIAL" | "WEBSCRAPER" | "DATA" | "LOCAL" | "MODELS" | "OTHER" | undefined;
    isActive?: boolean | undefined;
    description?: string | undefined;
    config?: Record<string, any> | undefined;
    sourceId?: string | undefined;
    toolSource?: "custom" | "agno" | "mcp" | undefined;
}>;
export declare class CreateToolDto extends CreateToolDto_base {
}
export type CreateToolType = z.infer<typeof CreateToolSchema>;
export {};
