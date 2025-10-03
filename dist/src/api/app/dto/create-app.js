"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateAppDto = exports.CreateAppSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateAppSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Nome é obrigatório').max(100).trim(),
    slug: zod_1.z
        .string()
        .min(1, 'Slug é obrigatório')
        .max(100)
        .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens')
        .optional(),
    icon: zod_1.z.string().max(100).optional(),
    color: zod_1.z.string().max(100).optional(),
    settings: zod_1.z.any().optional(),
});
class CreateAppDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateAppSchema) {
}
exports.CreateAppDto = CreateAppDto;
//# sourceMappingURL=create-app.js.map