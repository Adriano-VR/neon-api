"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateAgentDto = exports.CreateAgentSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateAgentSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim(),
    instructions: zod_1.z.string().min(1, 'Instruções são obrigatórias').trim().optional(),
    description: zod_1.z
        .string()
        .max(500, 'Descrição deve ter no máximo 500 caracteres')
        .trim()
        .optional(),
    category: zod_1.z
        .string()
        .max(50, 'Categoria deve ter no máximo 50 caracteres')
        .trim()
        .optional(),
    modelId: zod_1.z.string(),
    workspaceId: zod_1.z.string().optional(),
    is_published: zod_1.z.boolean().optional(),
    status: zod_1.z.enum(['ACTIVE', 'INACTIVE', 'PENDING']).optional(),
});
class CreateAgentDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateAgentSchema) {
}
exports.CreateAgentDto = CreateAgentDto;
//# sourceMappingURL=create-agent.js.map