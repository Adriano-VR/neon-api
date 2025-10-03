"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateMcpServerSchema = void 0;
const zod_1 = require("zod");
exports.UpdateMcpServerSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, 'Nome deve ter pelo menos 3 caracteres')
        .max(50, 'Nome deve ter no máximo 50 caracteres')
        .optional(),
    description: zod_1.z.string().optional(),
    url: zod_1.z.string().url('URL deve ser válida').optional(),
    port: zod_1.z
        .number()
        .min(1, 'Porta deve ser maior que 0')
        .max(65535, 'Porta deve ser menor que 65536')
        .optional(),
    protocol: zod_1.z.enum(['http', 'https', 'ws', 'wss']).optional(),
    version: zod_1.z
        .string()
        .max(20, 'Versão deve ter no máximo 20 caracteres')
        .optional(),
    status: zod_1.z
        .enum(['ACTIVE', 'INACTIVE', 'CONNECTING', 'ERROR', 'maintenance'])
        .optional(),
    isActive: zod_1.z.boolean().optional(),
    settings: zod_1.z.record(zod_1.z.any()).optional(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
});
//# sourceMappingURL=update-mcp-server.js.map