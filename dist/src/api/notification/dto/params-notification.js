"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationIdSchema = void 0;
const zod_1 = require("zod");
exports.NotificationIdSchema = zod_1.z.object({
    id: zod_1.z.string().uuid('ID deve ser um UUID válido'),
});
//# sourceMappingURL=params-notification.js.map