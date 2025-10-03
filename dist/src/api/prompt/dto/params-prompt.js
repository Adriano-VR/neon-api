"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptSlugSchema = exports.PromptIdSchema = void 0;
const zod_1 = require("zod");
exports.PromptIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.PromptSlugSchema = zod_1.z.object({
    slug: zod_1.z.string().min(1, 'Slug é obrigatório'),
});
//# sourceMappingURL=params-prompt.js.map