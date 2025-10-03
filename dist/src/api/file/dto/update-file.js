"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateFileSchema = void 0;
const zod_1 = require("zod");
exports.UpdateFileSchema = zod_1.z
    .object({
    name: zod_1.z
        .string()
        .min(1, 'Nome deve ter pelo menos 1 caractere')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .trim()
        .optional(),
    url: zod_1.z.string().url('URL deve ser uma URL válida').trim().optional(),
    size: zod_1.z
        .number()
        .int('Tamanho deve ser um número inteiro')
        .min(0, 'Tamanho deve ser maior ou igual a 0')
        .optional(),
})
    .passthrough();
//# sourceMappingURL=update-file.js.map