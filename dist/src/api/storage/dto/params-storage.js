"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageIdDto = exports.StorageIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.StorageIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
class StorageIdDto extends (0, nestjs_zod_1.createZodDto)(exports.StorageIdSchema) {
}
exports.StorageIdDto = StorageIdDto;
//# sourceMappingURL=params-storage.js.map