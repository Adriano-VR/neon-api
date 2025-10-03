"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileIdDto = exports.FileIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.FileIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
class FileIdDto extends (0, nestjs_zod_1.createZodDto)(exports.FileIdSchema) {
}
exports.FileIdDto = FileIdDto;
//# sourceMappingURL=params-file.js.map