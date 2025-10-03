"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateVectorFileSchema = void 0;
const zod_1 = require("zod");
exports.UpdateVectorFileSchema = zod_1.z
    .object({
    name: zod_1.z
        .string()
        .min(1, 'Nome deve ter pelo menos 1 caractere')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .trim()
        .optional(),
    path: zod_1.z
        .string()
        .min(1, 'Caminho deve ter pelo menos 1 caractere')
        .max(500, 'Caminho deve ter no máximo 500 caracteres')
        .trim()
        .optional(),
    size: zod_1.z
        .number()
        .int('Tamanho deve ser um número inteiro')
        .min(0, 'Tamanho deve ser maior ou igual a 0')
        .optional(),
    storageId: zod_1.z
        .string()
        .optional(),
})
    .passthrough();
//# sourceMappingURL=update-vector-file.js.map