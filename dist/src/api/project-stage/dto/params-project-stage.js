"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectStageNameSchema = exports.ProjectStageIdSchema = void 0;
const zod_1 = require("zod");
exports.ProjectStageIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.ProjectStageNameSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Nome é obrigatório'),
});
//# sourceMappingURL=params-project-stage.js.map