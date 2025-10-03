"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateDialogDto = exports.CreateDialogSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateDialogSchema = zod_1.z.object({
    threadId: zod_1.z.string().optional(),
    sessionId: zod_1.z
        .string()
        .min(1, 'Session ID deve ter pelo menos 1 caractere')
        .max(100, 'Session ID deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    sender: zod_1.z.object({
        entity: zod_1.z.enum(['USER', 'AGENT', 'TASK', 'SYSTEM', 'CONTACT', 'CREDENTIAL']),
        identifier: zod_1.z.string(),
        name: zod_1.z.string().optional(),
        app: zod_1.z.string().optional(),
    }).optional(),
    destination: zod_1.z.object({
        entity: zod_1.z.enum(['USER', 'AGENT', 'TASK', 'SYSTEM', 'CONTACT', 'CREDENTIAL']),
        identifier: zod_1.z.string(),
        name: zod_1.z.string().optional(),
        app: zod_1.z.string().optional(),
    }).optional(),
    content: zod_1.z
        .object({
        type: zod_1.z.enum([
            'TEXT',
            'IMAGE',
            'VIDEO',
            'AUDIO',
            'DOCUMENT',
            'LOCATION',
            'CONTACT',
            'FILE',
        ]),
        text: zod_1.z.string().optional(),
        payload: zod_1.z.any().optional(),
    })
        .default({ type: 'TEXT', text: '', payload: {} }),
    metadata: zod_1.z.record(zod_1.z.any()).default({}),
    timestamp: zod_1.z
        .string()
        .datetime('Timestamp deve ser uma data válida')
        .optional()
        .or(zod_1.z.date()),
});
class CreateDialogDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateDialogSchema) {
}
exports.CreateDialogDto = CreateDialogDto;
//# sourceMappingURL=create-dialog.js.map