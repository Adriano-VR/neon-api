"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceSlugSchema = exports.WorkspaceIdSchema = void 0;
const zod_1 = require("zod");
exports.WorkspaceIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.WorkspaceSlugSchema = zod_1.z.object({
    slug: zod_1.z.string().min(1, 'Slug é obrigatório'),
});
//# sourceMappingURL=params-workspace.js.map