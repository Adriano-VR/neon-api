"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateFileDto = exports.CreateFileSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateFileSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .trim(),
    url: zod_1.z.string().url('URL deve ser uma URL válida').trim(),
    size: zod_1.z
        .number()
        .int('Tamanho deve ser um número inteiro')
        .min(0, 'Tamanho deve ser maior ou igual a 0'),
    storageId: zod_1.z.string().cuid('ID do Storage deve ser um CUID válido').trim(),
});
class CreateFileDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateFileSchema) {
}
exports.CreateFileDto = CreateFileDto;
//# sourceMappingURL=create-file.js.map