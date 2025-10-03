"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreatePromptSchema = void 0;
const zod_1 = require("zod");
exports.CreatePromptSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres'),
    title: zod_1.z
        .string()
        .min(1, 'Título é obrigatório')
        .max(255, 'Título deve ter no máximo 255 caracteres'),
    content: zod_1.z.string().min(1, 'Conteúdo é obrigatório'),
    description: zod_1.z.string().optional(),
    category: zod_1.z.string().optional(),
    is_active: zod_1.z.boolean().optional().default(true),
    is_default: zod_1.z.boolean().optional().default(false),
    metadata: zod_1.z.record(zod_1.z.any()).optional().default({}),
    workspace_id: zod_1.z.string().min(1, 'Workspace ID é obrigatório'),
});
//# sourceMappingURL=create-prompt.js.map