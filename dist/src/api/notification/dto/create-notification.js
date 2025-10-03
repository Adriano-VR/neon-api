"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateNotificationSchema = void 0;
const zod_1 = require("zod");
exports.CreateNotificationSchema = zod_1.z.object({
    type: zod_1.z.string().min(1, 'Tipo é obrigatório'),
    title: zod_1.z.string().min(1, 'Título é obrigatório'),
    message: zod_1.z.string().min(1, 'Mensagem é obrigatória'),
    profileId: zod_1.z.string().uuid('ID do perfil deve ser um UUID válido'),
    workspaceId: zod_1.z.string().uuid('ID do workspace deve ser um UUID válido'),
    data: zod_1.z.record(zod_1.z.any()).optional(),
    isRead: zod_1.z.boolean().default(false),
});
//# sourceMappingURL=create-notification.js.map