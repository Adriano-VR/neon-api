"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RawContactEmailDto = exports.RawContactIdDto = exports.RawContactEmailSchema = exports.RawContactIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.RawContactIdSchema = zod_1.z.object({
    id: zod_1.z.string().uuid('ID deve ser um UUID válido'),
});
exports.RawContactEmailSchema = zod_1.z.object({
    email: zod_1.z.string().email('Email deve ser válido'),
});
class RawContactIdDto extends (0, nestjs_zod_1.createZodDto)(exports.RawContactIdSchema) {
}
exports.RawContactIdDto = RawContactIdDto;
class RawContactEmailDto extends (0, nestjs_zod_1.createZodDto)(exports.RawContactEmailSchema) {
}
exports.RawContactEmailDto = RawContactEmailDto;
//# sourceMappingURL=params-raw-contact.js.map