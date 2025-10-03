"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventIdDto = exports.EventIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.EventIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
class EventIdDto extends (0, nestjs_zod_1.createZodDto)(exports.EventIdSchema) {
}
exports.EventIdDto = EventIdDto;
//# sourceMappingURL=params-event.js.map