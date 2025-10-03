"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactEmailDto = exports.ContactIdDto = exports.ContactEmailSchema = exports.ContactIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.ContactIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.ContactEmailSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .email('Email deve ter um formato válido')
        .min(1, 'Email é obrigatório'),
});
class ContactIdDto extends (0, nestjs_zod_1.createZodDto)(exports.ContactIdSchema) {
}
exports.ContactIdDto = ContactIdDto;
class ContactEmailDto extends (0, nestjs_zod_1.createZodDto)(exports.ContactEmailSchema) {
}
exports.ContactEmailDto = ContactEmailDto;
//# sourceMappingURL=params-contact.js.map