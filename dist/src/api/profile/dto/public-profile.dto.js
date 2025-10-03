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
exports.PublicProfileResponseDto = exports.UpdatePublicProfileDto = exports.InterestDto = exports.ProjectDto = exports.TribeDto = exports.LinkDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class LinkDto {
}
exports.LinkDto = LinkDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tipo do link',
        enum: ['whatsapp', 'instagram', 'telegram', 'x', 'email'],
    }),
    __metadata("design:type", String)
], LinkDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Valor do link (username, email, telefone, etc.)',
        example: '@usuario ou usuario@email.com',
    }),
    __metadata("design:type", String)
], LinkDto.prototype, "value", void 0);
class TribeDto {
}
exports.TribeDto = TribeDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Nome da tribo' }),
    __metadata("design:type", String)
], TribeDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Descrição da tribo (opcional)' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], TribeDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cor da tribo (opcional)' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], TribeDto.prototype, "color", void 0);
class ProjectDto {
}
exports.ProjectDto = ProjectDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Título do projeto' }),
    __metadata("design:type", String)
], ProjectDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Descrição do projeto (opcional)' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProjectDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'URL do projeto (opcional)' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProjectDto.prototype, "url", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cor do projeto (opcional)' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ProjectDto.prototype, "color", void 0);
class InterestDto {
}
exports.InterestDto = InterestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Nome do interesse' }),
    __metadata("design:type", String)
], InterestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Categoria do interesse (opcional)' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], InterestDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cor do interesse (opcional)' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], InterestDto.prototype, "color", void 0);
class UpdatePublicProfileDto {
}
exports.UpdatePublicProfileDto = UpdatePublicProfileDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Links do perfil', type: [LinkDto] }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdatePublicProfileDto.prototype, "links", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Tribos do perfil', type: [TribeDto] }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdatePublicProfileDto.prototype, "tribes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Projetos do perfil', type: [ProjectDto] }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdatePublicProfileDto.prototype, "projects", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Interesses do perfil', type: [InterestDto] }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdatePublicProfileDto.prototype, "interests", void 0);
class PublicProfileResponseDto {
}
exports.PublicProfileResponseDto = PublicProfileResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "displayName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "profilePicture", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "bio", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], PublicProfileResponseDto.prototype, "jobTitle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [LinkDto] }),
    __metadata("design:type", Array)
], PublicProfileResponseDto.prototype, "links", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [TribeDto] }),
    __metadata("design:type", Array)
], PublicProfileResponseDto.prototype, "tribes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [ProjectDto] }),
    __metadata("design:type", Array)
], PublicProfileResponseDto.prototype, "projects", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [InterestDto] }),
    __metadata("design:type", Array)
], PublicProfileResponseDto.prototype, "interests", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], PublicProfileResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], PublicProfileResponseDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=public-profile.dto.js.map