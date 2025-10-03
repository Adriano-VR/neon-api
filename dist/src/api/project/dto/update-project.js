"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateProjectSchema = void 0;
const zod_1 = require("zod");
exports.UpdateProjectSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .optional(),
    description: zod_1.z.string().optional(),
    status: zod_1.z
        .enum([
        'PENDING',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED',
        'ACTIVE',
        'INACTIVE',
        'BLOCKED',
        'SUSPENDED',
        'DRAFT',
    ])
        .optional(),
    createdBy: zod_1.z.string().min(1, 'Created By é obrigatório').optional(),
    workspaceId: zod_1.z.string().min(1, 'Workspace ID é obrigatório').optional(),
});
//# sourceMappingURL=update-project.js.map