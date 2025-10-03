"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateWorkspaceDto = exports.UpdateWorkspaceSchema = void 0;
const zod_1 = require("zod");
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
exports.UpdateWorkspaceSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome deve ter pelo menos 1 caractere')
        .max(100, 'Nome deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
    description: zod_1.z
        .string()
        .max(500, 'Descrição deve ter no máximo 500 caracteres')
        .trim()
        .optional(),
    is_default: zod_1.z.boolean().optional(),
    settings: zod_1.z.record(zod_1.z.any()).optional(),
    slug: zod_1.z
        .string()
        .min(1, 'Slug deve ter pelo menos 1 caractere')
        .max(100, 'Slug deve ter no máximo 100 caracteres')
        .trim()
        .optional(),
});
class UpdateWorkspaceDto {
}
exports.UpdateWorkspaceDto = UpdateWorkspaceDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Nome do workspace',
        example: 'Meu Workspace',
        required: false,
        minLength: 1,
        maxLength: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1, { message: 'Nome deve ter pelo menos 1 caractere' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Nome deve ter no máximo 100 caracteres' }),
    __metadata("design:type", String)
], UpdateWorkspaceDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Descrição do workspace',
        example: 'Workspace para projetos pessoais',
        required: false,
        maxLength: 500,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(500, { message: 'Descrição deve ter no máximo 500 caracteres' }),
    __metadata("design:type", String)
], UpdateWorkspaceDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Se é o workspace padrão',
        example: false,
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateWorkspaceDto.prototype, "is_default", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Configurações do workspace',
        example: {},
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], UpdateWorkspaceDto.prototype, "settings", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Slug do workspace',
        example: 'meu-workspace',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1, { message: 'Slug deve ter pelo menos 1 caractere' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Slug deve ter no máximo 100 caracteres' }),
    __metadata("design:type", String)
], UpdateWorkspaceDto.prototype, "slug", void 0);
//# sourceMappingURL=update-workspace.js.map