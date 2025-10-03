"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateCredentialDto = exports.CreateCredentialSchema = void 0;
const client_1 = require("@prisma/client");
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CreateCredentialSchema = zod_1.z.object({
    appId: zod_1.z.string().min(1, 'appId é obrigatório').trim().optional(),
    mcpServerId: zod_1.z.string().min(1, 'mcpServerId é obrigatório').trim().optional(),
    slug: zod_1.z.string().min(1, 'slug é obrigatório').trim(),
    type: zod_1.z
        .enum(['DEFAULT', 'MCP', 'APP'], {
        errorMap: () => ({ message: 'type deve ser um valor válido' }),
    })
        .default('DEFAULT'),
    name: zod_1.z
        .string()
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    credencias: zod_1.z.any().optional(),
    provider: zod_1.z.string().trim().optional(),
    workspaceId: zod_1.z.string().trim().optional(),
    data: zod_1.z.any().optional(),
    status: zod_1.z
        .enum([
        client_1.CredentialStatus.PENDING,
        client_1.CredentialStatus.ACTIVE,
        client_1.CredentialStatus.INACTIVE,
        client_1.CredentialStatus.ERROR,
        client_1.CredentialStatus.CONNECTING,
    ], {
        errorMap: () => ({ message: 'status deve ser um valor válido' }),
    })
        .default('PENDING')
        .optional(),
    mcpServers: zod_1.z.array(zod_1.z.string()).optional(),
    selectedTools: zod_1.z.array(zod_1.z.any()).optional(),
    agentId: zod_1.z.string().trim().optional(),
    settings: zod_1.z.any().optional(),
});
class CreateCredentialDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateCredentialSchema) {
}
exports.CreateCredentialDto = CreateCredentialDto;
//# sourceMappingURL=create-credential.js.map