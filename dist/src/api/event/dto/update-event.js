"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateEventSchema = void 0;
const zod_1 = require("zod");
exports.UpdateEventSchema = zod_1.z
    .object({
    origin: zod_1.z
        .string()
        .min(1, 'Origem deve ter pelo menos 1 caractere')
        .max(100, 'Origem deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    type: zod_1.z
        .string()
        .min(1, 'Tipo deve ter pelo menos 1 caractere')
        .max(100, 'Tipo deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    data: zod_1.z.any().optional(),
    workspaceId: zod_1.z
        .string()
        .uuid('WorkspaceId deve ser um UUID válido')
        .optional(),
})
    .passthrough();
//# sourceMappingURL=update-event.js.map