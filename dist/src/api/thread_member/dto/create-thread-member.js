"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateThreadMemberDto = exports.CreateThreadMemberSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateThreadMemberSchema = zod_1.z.object({
    entity: zod_1.z.enum(['USER', 'CONTACT', 'AGENT'], {
        required_error: 'Entity é obrigatório',
        invalid_type_error: 'Entity deve ser: user, contact, agent ou credential',
    }),
    entityId: zod_1.z.string(),
    threadId: zod_1.z.string(),
    status: zod_1.z
        .string()
        .min(1, 'Status é obrigatório')
        .max(50, 'Status deve ter no máximo 50 caracteres')
        .trim()
        .default('ACTIVE'),
    metadata: zod_1.z.record(zod_1.z.any()).optional().default({}),
    createdById: zod_1.z
        .string()
        .optional(),
});
class CreateThreadMemberDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateThreadMemberSchema) {
}
exports.CreateThreadMemberDto = CreateThreadMemberDto;
//# sourceMappingURL=create-thread-member.js.map