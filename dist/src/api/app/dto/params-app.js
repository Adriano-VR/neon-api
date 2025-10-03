"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppSlugSchema = exports.AppIdSchema = void 0;
const zod_1 = require("zod");
exports.AppIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.AppSlugSchema = zod_1.z.object({
    slug: zod_1.z
        .string()
        .min(1, 'Slug é obrigatório')
        .max(100)
        .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
});
//# sourceMappingURL=params-app.js.map