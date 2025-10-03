"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateAgentSchema = exports.SimpleUpdateAgentSchema = void 0;
const zod_1 = require("zod");
exports.SimpleUpdateAgentSchema = zod_1.z
    .object({
    name: zod_1.z
        .string()
        .min(1, 'Nome deve ter pelo menos 1 caractere')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    instructions: zod_1.z
        .string()
        .min(1, 'Instruções devem ter pelo menos 1 caractere')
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
    is_template: zod_1.z.boolean().optional(),
    status: zod_1.z.enum(['ACTIVE', 'INACTIVE', 'PENDING']).optional(),
    category: zod_1.z.string().optional(),
    featured: zod_1.z.boolean().optional(),
    is_published: zod_1.z.boolean().optional(),
    memory: zod_1.z.any().optional(),
    context: zod_1.z.any().optional(),
    agentData: zod_1.z.any().optional(),
    userData: zod_1.z.any().optional(),
    knowledge: zod_1.z.any().optional(),
    extraData: zod_1.z.any().optional(),
    addContext: zod_1.z.boolean().optional(),
    resolveContext: zod_1.z.boolean().optional(),
    addHistoryToMessages: zod_1.z.boolean().optional(),
    searchKnowledge: zod_1.z.boolean().optional(),
    updateKnowledge: zod_1.z.boolean().optional(),
    debugMode: zod_1.z.boolean().optional(),
    mcpServersJson: zod_1.z.any().optional(),
})
    .passthrough();
exports.UpdateAgentSchema = exports.SimpleUpdateAgentSchema;
//# sourceMappingURL=update-agent.js.map