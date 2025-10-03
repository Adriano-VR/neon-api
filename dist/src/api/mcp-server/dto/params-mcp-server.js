"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpServerIdSchema = void 0;
const zod_1 = require("zod");
exports.McpServerIdSchema = zod_1.z.object({
    id: zod_1.z.string().uuid('ID deve ser um UUID válido'),
});
//# sourceMappingURL=params-mcp-server.js.map