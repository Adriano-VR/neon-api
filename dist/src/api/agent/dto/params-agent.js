"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentSlugDto = exports.AgentIdDto = exports.AgentSlugSchema = exports.AgentIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.AgentIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.AgentSlugSchema = zod_1.z.object({
    slug: zod_1.z
        .string()
        .min(1, 'Slug é obrigatório')
        .max(100, 'Slug deve ter no máximo 100 caracteres')
        .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
});
class AgentIdDto extends (0, nestjs_zod_1.createZodDto)(exports.AgentIdSchema) {
}
exports.AgentIdDto = AgentIdDto;
class AgentSlugDto extends (0, nestjs_zod_1.createZodDto)(exports.AgentSlugSchema) {
}
exports.AgentSlugDto = AgentSlugDto;
//# sourceMappingURL=params-agent.js.map