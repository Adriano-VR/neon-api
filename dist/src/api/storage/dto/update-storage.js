"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateStorageSchema = void 0;
const zod_1 = require("zod");
exports.UpdateStorageSchema = zod_1.z
    .object({
    name: zod_1.z
        .string()
        .min(1, 'Nome deve ter pelo menos 1 caractere')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    description: zod_1.z
        .string()
        .min(1, 'Descrição deve ter pelo menos 1 caractere')
        .max(500, 'Descrição deve ter no máximo 500 caracteres')
        .trim()
        .optional(),
    size: zod_1.z
        .number()
        .int('Tamanho deve ser um número inteiro')
        .min(0, 'Tamanho deve ser maior ou igual a 0')
        .optional(),
})
    .passthrough();
//# sourceMappingURL=update-storage.js.map