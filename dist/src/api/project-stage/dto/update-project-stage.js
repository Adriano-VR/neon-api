"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateProjectStageSchema = void 0;
const zod_1 = require("zod");
exports.UpdateProjectStageSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .optional(),
    description: zod_1.z.string().optional(),
    order: zod_1.z.number().int().min(0).optional(),
    projectId: zod_1.z.string().min(1, 'Project ID é obrigatório').optional(),
});
//# sourceMappingURL=update-project-stage.js.map