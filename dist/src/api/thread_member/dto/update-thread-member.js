"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateThreadMemberDto = exports.UpdateThreadMemberSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.UpdateThreadMemberSchema = zod_1.z.object({
    entity: zod_1.z
        .enum(['USER', 'CONTACT', 'AGENT'], {
        invalid_type_error: 'Entity deve ser: user, contact ou agent',
    })
        .optional(),
    entityId: zod_1.z.string().optional(),
    status: zod_1.z
        .string()
        .min(1, 'Status deve ter pelo menos 1 caractere')
        .max(50, 'Status deve ter no máximo 50 caracteres')
        .trim()
        .optional(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
    createdById: zod_1.z
        .string()
        .optional(),
});
class UpdateThreadMemberDto extends (0, nestjs_zod_1.createZodDto)(exports.UpdateThreadMemberSchema) {
}
exports.UpdateThreadMemberDto = UpdateThreadMemberDto;
//# sourceMappingURL=update-thread-member.js.map