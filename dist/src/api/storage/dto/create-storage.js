"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateStorageDto = exports.CreateStorageSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateStorageSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim(),
    description: zod_1.z
        .string()
        .min(1, 'Descrição é obrigatória')
        .max(500, 'Descrição deve ter no máximo 500 caracteres')
        .trim(),
    size: zod_1.z
        .number()
        .int('Tamanho deve ser um número inteiro')
        .min(0, 'Tamanho deve ser maior ou igual a 0'),
    workspaceId: zod_1.z.string().optional(),
    agentId: zod_1.z
        .string()
        .optional(),
});
class CreateStorageDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateStorageSchema) {
}
exports.CreateStorageDto = CreateStorageDto;
//# sourceMappingURL=create-storage.js.map