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
exports.LinkResponseDto = exports.UpdateLinkDto = exports.CreateLinkDto = exports.LinkType = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
var LinkType;
(function (LinkType) {
    LinkType["WHATSAPP"] = "whatsapp";
    LinkType["INSTAGRAM"] = "instagram";
    LinkType["TELEGRAM"] = "telegram";
    LinkType["X"] = "x";
    LinkType["EMAIL"] = "email";
})(LinkType || (exports.LinkType = LinkType = {}));
class CreateLinkDto {
}
exports.CreateLinkDto = CreateLinkDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tipo do link',
        enum: LinkType,
        example: LinkType.INSTAGRAM,
    }),
    (0, class_validator_1.IsEnum)(LinkType),
    __metadata("design:type", String)
], CreateLinkDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Valor do link (username, email, telefone, etc.)',
        example: '@usuario ou usuario@email.com',
    }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLinkDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Se o link está ativo',
        default: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateLinkDto.prototype, "isActive", void 0);
class UpdateLinkDto {
}
exports.UpdateLinkDto = UpdateLinkDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Tipo do link',
        enum: LinkType,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(LinkType),
    __metadata("design:type", String)
], UpdateLinkDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Valor do link (username, email, telefone, etc.)',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateLinkDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Se o link está ativo',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateLinkDto.prototype, "isActive", void 0);
class LinkResponseDto {
}
exports.LinkResponseDto = LinkResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], LinkResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: LinkType }),
    __metadata("design:type", String)
], LinkResponseDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], LinkResponseDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], LinkResponseDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], LinkResponseDto.prototype, "profileId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], LinkResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], LinkResponseDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=link.dto.js.map