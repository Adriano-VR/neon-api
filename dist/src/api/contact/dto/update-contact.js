"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateContactDto = exports.UpdateContactSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.UpdateContactSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome deve ter pelo menos 1 caractere')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .trim()
        .optional(),
    email: zod_1.z.string().email('Email deve ter um formato válido').optional(),
    phone: zod_1.z
        .string()
        .min(1, 'Telefone deve ter pelo menos 1 dígito')
        .max(20, 'Telefone deve ter no máximo 20 caracteres')
        .trim()
        .optional(),
    photo_url: zod_1.z.string().url('URL da foto deve ser válida').optional(),
    workspace_id: zod_1.z.string().min(1, 'Workspace ID é obrigatório').optional(),
});
class UpdateContactDto extends (0, nestjs_zod_1.createZodDto)(exports.UpdateContactSchema) {
}
exports.UpdateContactDto = UpdateContactDto;
//# sourceMappingURL=update-contact.js.map