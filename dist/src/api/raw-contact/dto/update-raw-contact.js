"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateRawContactDto = exports.UpdateRawContactSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.UpdateRawContactSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Nome é obrigatório').optional(),
    email: zod_1.z.string().email('Email deve ser válido').optional(),
    phone: zod_1.z.string().optional(),
    company: zod_1.z.string().optional(),
    position: zod_1.z.string().optional(),
    industry: zod_1.z.string().optional(),
    source: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
    score: zod_1.z.number().int().min(0).optional(),
    lastContact: zod_1.z.date().optional(),
    nextFollowUp: zod_1.z.date().optional(),
    linkedinUrl: zod_1.z.string().url('LinkedIn URL deve ser válida').optional(),
    website: zod_1.z.string().url('Website deve ser válido').optional(),
    location: zod_1.z.string().optional(),
    size: zod_1.z.string().optional(),
    budget: zod_1.z.string().optional(),
    timeline: zod_1.z.string().optional(),
    placeId: zod_1.z.string().optional(),
    workspaceId: zod_1.z
        .string()
        .uuid('Workspace ID deve ser um UUID válido')
        .optional(),
});
class UpdateRawContactDto extends (0, nestjs_zod_1.createZodDto)(exports.UpdateRawContactSchema) {
}
exports.UpdateRawContactDto = UpdateRawContactDto;
//# sourceMappingURL=update-raw-contact.js.map