"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePromptSchema = void 0;
const zod_1 = require("zod");
exports.UpdatePromptSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .optional(),
    title: zod_1.z
        .string()
        .min(1, 'Título é obrigatório')
        .max(255, 'Título deve ter no máximo 255 caracteres')
        .optional(),
    content: zod_1.z.string().min(1, 'Conteúdo é obrigatório').optional(),
    description: zod_1.z.string().optional(),
    category: zod_1.z.string().optional(),
    is_active: zod_1.z.boolean().optional(),
    is_default: zod_1.z.boolean().optional(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
    workspace_id: zod_1.z.string().min(1, 'Workspace ID é obrigatório').optional(),
    slug: zod_1.z.string().optional(),
});
//# sourceMappingURL=update-prompt.js.map