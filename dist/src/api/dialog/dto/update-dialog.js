"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateDialogDto = exports.UpdateDialogSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.UpdateDialogSchema = zod_1.z.object({
    threadId: zod_1.z.string().optional(),
    sessionId: zod_1.z
        .string()
        .min(1, 'Session ID deve ter pelo menos 1 caractere')
        .max(100, 'Session ID deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    sender: zod_1.z.record(zod_1.z.any()).optional(),
    destination: zod_1.z.record(zod_1.z.any()).optional(),
    content: zod_1.z.record(zod_1.z.any()).optional(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
    timestamp: zod_1.z
        .string()
        .datetime('Timestamp deve ser uma data válida')
        .optional()
        .or(zod_1.z.date()),
    credentialId: zod_1.z
        .string()
        .optional(),
});
class UpdateDialogDto extends (0, nestjs_zod_1.createZodDto)(exports.UpdateDialogSchema) {
}
exports.UpdateDialogDto = UpdateDialogDto;
//# sourceMappingURL=update-dialog.js.map