"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThreadMemberEntityDto = exports.ThreadMemberThreadIdDto = exports.ThreadMemberIdDto = exports.ThreadMemberEntitySchema = exports.ThreadMemberThreadIdSchema = exports.ThreadMemberIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.ThreadMemberIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.ThreadMemberThreadIdSchema = zod_1.z.object({
    threadId: zod_1.z.string(),
});
exports.ThreadMemberEntitySchema = zod_1.z.object({
    entity: zod_1.z.enum(['USER', 'CONTACT', 'AGENT', 'credential'], {
        required_error: 'Entity é obrigatório',
        invalid_type_error: 'Entity deve ser: user, contact, agent ou credential',
    }),
    entityId: zod_1.z.string(),
});
class ThreadMemberIdDto extends (0, nestjs_zod_1.createZodDto)(exports.ThreadMemberIdSchema) {
}
exports.ThreadMemberIdDto = ThreadMemberIdDto;
class ThreadMemberThreadIdDto extends (0, nestjs_zod_1.createZodDto)(exports.ThreadMemberThreadIdSchema) {
}
exports.ThreadMemberThreadIdDto = ThreadMemberThreadIdDto;
class ThreadMemberEntityDto extends (0, nestjs_zod_1.createZodDto)(exports.ThreadMemberEntitySchema) {
}
exports.ThreadMemberEntityDto = ThreadMemberEntityDto;
//# sourceMappingURL=params-thread-member.js.map