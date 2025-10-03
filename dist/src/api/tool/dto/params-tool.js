"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolSlugDto = exports.ToolIdDto = exports.ToolSlugSchema = exports.ToolIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.ToolIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.ToolSlugSchema = zod_1.z.object({
    slug: zod_1.z
        .string()
        .min(1, 'Slug é obrigatório')
        .max(100, 'Slug deve ter no máximo 100 caracteres')
        .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
});
class ToolIdDto extends (0, nestjs_zod_1.createZodDto)(exports.ToolIdSchema) {
}
exports.ToolIdDto = ToolIdDto;
class ToolSlugDto extends (0, nestjs_zod_1.createZodDto)(exports.ToolSlugSchema) {
}
exports.ToolSlugDto = ToolSlugDto;
//# sourceMappingURL=params-tool.js.map