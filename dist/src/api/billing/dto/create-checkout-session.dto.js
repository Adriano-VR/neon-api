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
exports.CreateCheckoutSessionDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateCheckoutSessionDto {
}
exports.CreateCheckoutSessionDto = CreateCheckoutSessionDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID do workspace',
        example: '550e8400-e29b-41d4-a716-446655440000',
    }),
    (0, class_validator_1.IsString)({ message: 'workspaceId deve ser uma string' }),
    (0, class_validator_1.IsUUID)('4', { message: 'workspaceId deve ser um UUID válido' }),
    __metadata("design:type", String)
], CreateCheckoutSessionDto.prototype, "workspaceId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID do preço no Stripe',
        example: 'price_1234567890abcdef',
    }),
    (0, class_validator_1.IsString)({ message: 'priceId deve ser uma string' }),
    __metadata("design:type", String)
], CreateCheckoutSessionDto.prototype, "priceId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'URL de redirecionamento em caso de sucesso',
        example: 'https://app.supersquad.com/billing/success',
    }),
    (0, class_validator_1.IsString)({ message: 'successUrl deve ser uma string' }),
    (0, class_validator_1.IsUrl)({
        protocols: ['http', 'https'],
        require_protocol: true,
        require_tld: false,
    }, { message: 'successUrl deve ser uma URL válida' }),
    __metadata("design:type", String)
], CreateCheckoutSessionDto.prototype, "successUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'URL de redirecionamento em caso de cancelamento',
        example: 'https://app.supersquad.com/billing/cancel',
    }),
    (0, class_validator_1.IsString)({ message: 'cancelUrl deve ser uma string' }),
    (0, class_validator_1.IsUrl)({
        protocols: ['http', 'https'],
        require_protocol: true,
        require_tld: false,
    }, { message: 'cancelUrl deve ser uma URL válida' }),
    __metadata("design:type", String)
], CreateCheckoutSessionDto.prototype, "cancelUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Email do cliente (opcional)',
        example: 'cliente@exemplo.com',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)({}, { message: 'customerEmail deve ser um email válido' }),
    __metadata("design:type", String)
], CreateCheckoutSessionDto.prototype, "customerEmail", void 0);
//# sourceMappingURL=create-checkout-session.dto.js.map