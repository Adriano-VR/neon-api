"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateToolSchema = void 0;
const zod_1 = require("zod");
exports.UpdateToolSchema = zod_1.z
    .object({
    name: zod_1.z
        .string()
        .min(1, 'Nome deve ter pelo menos 1 caractere')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    description: zod_1.z
        .string()
        .max(500, 'Descrição deve ter no máximo 500 caracteres')
        .trim()
        .optional(),
    slug: zod_1.z
        .string()
        .min(1, 'Slug deve ter pelo menos 1 caractere')
        .max(100, 'Slug deve ter no máximo 100 caracteres')
        .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens')
        .trim()
        .optional(),
    type: zod_1.z
        .enum([
        'SEARCH',
        'SOCIAL',
        'WEBSCRAPER',
        'DATA',
        'LOCAL',
        'MODELS',
        'OTHER',
    ])
        .optional(),
    config: zod_1.z.record(zod_1.z.any()).optional(),
    isActive: zod_1.z.boolean().optional(),
    toolSource: zod_1.z.enum(['agno', 'custom', 'mcp']).optional(),
    sourceId: zod_1.z.string().optional(),
})
    .passthrough();
//# sourceMappingURL=update-tool.js.map