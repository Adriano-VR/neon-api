"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InitStreamingDto = exports.InitStreamingSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.InitStreamingSchema = zod_1.z.object({
    userId: zod_1.z.string(),
    agentId: zod_1.z.string(),
    threadId: zod_1.z.string().optional(),
    message: zod_1.z.any(),
    isWidget: zod_1.z.boolean().optional().default(false),
});
class InitStreamingDto extends (0, nestjs_zod_1.createZodDto)(exports.InitStreamingSchema) {
}
exports.InitStreamingDto = InitStreamingDto;
//# sourceMappingURL=init-streaming.dto.js.map