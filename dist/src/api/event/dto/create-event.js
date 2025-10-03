"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateEventDto = exports.CreateEventSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateEventSchema = zod_1.z.object({
    origin: zod_1.z
        .string()
        .min(1, 'Origem é obrigatória')
        .max(100, 'Origem deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    type: zod_1.z
        .string()
        .min(1, 'Tipo é obrigatório')
        .max(100, 'Tipo deve ter no máximo 100 caracteres')
        .trim(),
    data: zod_1.z.any().optional(),
    workspaceId: zod_1.z
        .string()
        .optional(),
});
class CreateEventDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateEventSchema) {
}
exports.CreateEventDto = CreateEventDto;
//# sourceMappingURL=create-event.js.map