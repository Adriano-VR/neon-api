import { z } from 'zod';
export declare const UpdateToolSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["SEARCH", "SOCIAL", "WEBSCRAPER", "DATA", "LOCAL", "MODELS", "OTHER"]>>;
    config: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    toolSource: z.ZodOptional<z.ZodEnum<["agno", "custom", "mcp"]>>;
    sourceId: z.ZodOptional<z.ZodString>;
}, "passthrough", z.ZodTypeAny, z.objectOutputType<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["SEARCH", "SOCIAL", "WEBSCRAPER", "DATA", "LOCAL", "MODELS", "OTHER"]>>;
    config: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    toolSource: z.ZodOptional<z.ZodEnum<["agno", "custom", "mcp"]>>;
    sourceId: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">, z.objectInputType<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["SEARCH", "SOCIAL", "WEBSCRAPER", "DATA", "LOCAL", "MODELS", "OTHER"]>>;
    config: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    toolSource: z.ZodOptional<z.ZodEnum<["agno", "custom", "mcp"]>>;
    sourceId: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">>;
export type UpdateToolType = z.infer<typeof UpdateToolSchema>;
