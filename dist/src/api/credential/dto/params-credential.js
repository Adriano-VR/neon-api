"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CredentialUuidDto = exports.CredentialIdDto = exports.CredentialUuidSchema = exports.CredentialIdSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.CredentialIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID é obrigatório'),
});
exports.CredentialUuidSchema = zod_1.z.object({
    uuid: zod_1.z.string(),
});
class CredentialIdDto extends (0, nestjs_zod_1.createZodDto)(exports.CredentialIdSchema) {
}
exports.CredentialIdDto = CredentialIdDto;
class CredentialUuidDto extends (0, nestjs_zod_1.createZodDto)(exports.CredentialUuidSchema) {
}
exports.CredentialUuidDto = CredentialUuidDto;
//# sourceMappingURL=params-credential.js.map