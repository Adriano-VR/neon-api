"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCredentialDto = exports.UpdateCredentialSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.UpdateCredentialSchema = zod_1.z.object({
    flowId: zod_1.z.string().min(1, 'flowId não pode ser vazio').trim().optional(),
    appId: zod_1.z.string().min(1, 'appId não pode ser vazio').trim().optional(),
    status: zod_1.z.string().min(1, 'status não pode ser vazio').trim().optional(),
    type: zod_1.z
        .enum(['default'], {
        errorMap: () => ({ message: 'type deve ser um valor válido' }),
    })
        .optional(),
    name: zod_1.z
        .string()
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    credencias: zod_1.z.any().optional(),
    provider: zod_1.z.string().min(1, 'provider não pode ser vazio').trim().optional(),
    workspaceId: zod_1.z.string().trim().optional(),
    data: zod_1.z.any().optional(),
    agentId: zod_1.z.string().trim().optional().nullable(),
    settings: zod_1.z.any().optional(),
});
class UpdateCredentialDto extends (0, nestjs_zod_1.createZodDto)(exports.UpdateCredentialSchema) {
}
exports.UpdateCredentialDto = UpdateCredentialDto;
//# sourceMappingURL=update-credential.js.map