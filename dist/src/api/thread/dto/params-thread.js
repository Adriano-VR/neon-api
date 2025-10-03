"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThreadUuidDto = exports.ThreadIdDto = exports.ThreadUuidSchema = exports.ThreadIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.ThreadIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.ThreadUuidSchema = zod_1.z.object({
    uuid: zod_1.z.string(),
});
class ThreadIdDto extends (0, nestjs_zod_1.createZodDto)(exports.ThreadIdSchema) {
}
exports.ThreadIdDto = ThreadIdDto;
class ThreadUuidDto extends (0, nestjs_zod_1.createZodDto)(exports.ThreadUuidSchema) {
}
exports.ThreadUuidDto = ThreadUuidDto;
//# sourceMappingURL=params-thread.js.map