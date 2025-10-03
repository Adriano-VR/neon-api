"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VectorFileIdDto = exports.VectorFileIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.VectorFileIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
class VectorFileIdDto extends (0, nestjs_zod_1.createZodDto)(exports.VectorFileIdSchema) {
}
exports.VectorFileIdDto = VectorFileIdDto;
//# sourceMappingURL=params-vector-file.js.map