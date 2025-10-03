"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateMcpServerSchema = void 0;
const zod_1 = require("zod");
exports.CreateMcpServerSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, 'Nome deve ter pelo menos 3 caracteres')
        .max(50, 'Nome deve ter no máximo 50 caracteres'),
    description: zod_1.z.string().optional(),
    url: zod_1.z.string().url('URL deve ser válida').optional(),
    port: zod_1.z
        .number()
        .min(1, 'Porta deve ser maior que 0')
        .max(65535, 'Porta deve ser menor que 65536')
        .optional(),
    protocol: zod_1.z.enum(['http', 'https', 'ws', 'wss']).default('http'),
    version: zod_1.z
        .string()
        .max(20, 'Versão deve ter no máximo 20 caracteres')
        .optional(),
    settings: zod_1.z.record(zod_1.z.any()).optional(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
    workspaceId: zod_1.z.string().uuid('Workspace ID deve ser um UUID válido'),
});
//# sourceMappingURL=create-mcp-server.js.map