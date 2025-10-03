"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateContactDto = exports.CreateContactSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateContactSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres'),
    email: zod_1.z.string().email('Email deve ter um formato válido').optional(),
    phone: zod_1.z.string().optional(),
    photoUrl: zod_1.z.string().url('URL da foto deve ser válida').optional(),
    workspaceId: zod_1.z.string().min(1, 'Workspace ID é obrigatório'),
});
class CreateContactDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateContactSchema) {
}
exports.CreateContactDto = CreateContactDto;
//# sourceMappingURL=create-contact.js.map