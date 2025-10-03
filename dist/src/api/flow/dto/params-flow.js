"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlowIdDto = exports.FlowIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.FlowIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
class FlowIdDto extends (0, nestjs_zod_1.createZodDto)(exports.FlowIdSchema) {
}
exports.FlowIdDto = FlowIdDto;
//# sourceMappingURL=params-flow.js.map