"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DialogUuidDto = exports.DialogIdDto = exports.DialogUuidSchema = exports.DialogIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.DialogIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.DialogUuidSchema = zod_1.z.object({
    uuid: zod_1.z.string(),
});
class DialogIdDto extends (0, nestjs_zod_1.createZodDto)(exports.DialogIdSchema) {
}
exports.DialogIdDto = DialogIdDto;
class DialogUuidDto extends (0, nestjs_zod_1.createZodDto)(exports.DialogUuidSchema) {
}
exports.DialogUuidDto = DialogUuidDto;
//# sourceMappingURL=params-dialog.js.map