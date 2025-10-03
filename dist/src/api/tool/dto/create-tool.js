"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateToolDto = exports.CreateToolSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateToolSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim(),
    description: zod_1.z
        .string()
        .max(500, 'Descrição deve ter no máximo 500 caracteres')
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
    config: zod_1.z.record(zod_1.z.any()).optional().default({}),
    isActive: zod_1.z.boolean().optional().default(true),
    agentId: zod_1.z.string().min(1, 'ID do agente é obrigatório'),
    toolSource: zod_1.z.enum(['agno', 'custom', 'mcp']).optional().default('custom'),
    sourceId: zod_1.z.string().optional(),
});
class CreateToolDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateToolSchema) {
}
exports.CreateToolDto = CreateToolDto;
//# sourceMappingURL=create-tool.js.map