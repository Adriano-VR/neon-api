"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateVectorFileDto = exports.CreateVectorFileSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateVectorFileSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .trim(),
    url: zod_1.z
        .string()
        .min(1, 'Caminho é obrigatório')
        .max(500, 'Caminho deve ter no máximo 500 caracteres')
        .trim(),
    usage: zod_1.z.any(),
    storageId: zod_1.z.string().min(1, 'ID do VectorStorage é obrigatório'),
});
class CreateVectorFileDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateVectorFileSchema) {
}
exports.CreateVectorFileDto = CreateVectorFileDto;
//# sourceMappingURL=create-vector-file.js.map