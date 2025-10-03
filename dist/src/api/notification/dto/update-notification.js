"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateNotificationSchema = void 0;
const zod_1 = require("zod");
exports.UpdateNotificationSchema = zod_1.z.object({
    type: zod_1.z.string().min(1, 'Tipo é obrigatório').optional(),
    title: zod_1.z.string().min(1, 'Título é obrigatório').optional(),
    message: zod_1.z.string().min(1, 'Mensagem é obrigatória').optional(),
    data: zod_1.z.record(zod_1.z.any()).optional(),
    isRead: zod_1.z.boolean().optional(),
});
//# sourceMappingURL=update-notification.js.map