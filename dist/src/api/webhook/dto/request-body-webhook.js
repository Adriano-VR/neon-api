"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestBodyWebhookSchema = void 0;
const zod_1 = require("zod");
exports.RequestBodyWebhookSchema = zod_1.z.object({
    session_id: zod_1.z.string().optional(),
    sender: zod_1.z.object({
        entity: zod_1.z.enum(['USER', 'CONTACT', 'AGENT', 'credential']),
        identifier: zod_1.z.string(),
        app: zod_1.z.enum([
            'WEB_CHAT',
            'WHATSAPP_WEB',
            'WHATSAPP_API',
            'INSTAGRAM',
            'TELEGRAM',
            'AGENT',
        ]),
    }),
    destination: zod_1.z.object({
        entity: zod_1.z.enum(['USER', 'CONTACT', 'AGENT', 'credential']),
        identifier: zod_1.z.string(),
        app: zod_1.z.enum([
            'WEB_CHAT',
            'WHATSAPP_WEB',
            'WHATSAPP_API',
            'INSTAGRAM',
            'TELEGRAM',
            'AGENT',
        ]),
    }),
    content: zod_1.z.object({
        type: zod_1.z.enum(['TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'FILE']),
        payload: zod_1.z.object({
            text: zod_1.z.string(),
        }),
    }),
    metadata: zod_1.z.any(),
    timestamp: zod_1.z.string(),
});
//# sourceMappingURL=request-body-webhook.js.map