"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateAppDto = exports.UpdateAppSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.UpdateAppSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100).trim().optional(),
    slug: zod_1.z
        .string()
        .min(1)
        .max(100)
        .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens')
        .optional(),
    icon: zod_1.z.string().max(100).optional(),
    color: zod_1.z.string().max(100).optional(),
    settings: zod_1.z.any().optional(),
});
class UpdateAppDto extends (0, nestjs_zod_1.createZodDto)(exports.UpdateAppSchema) {
}
exports.UpdateAppDto = UpdateAppDto;
//# sourceMappingURL=update-app.js.map