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
exports.CustomerPaymentMethodsQueryDto = exports.PaymentMethodParamsDto = exports.UpdatePaymentMethodDto = exports.CreatePaymentMethodDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreatePaymentMethodDto {
}
exports.CreatePaymentMethodDto = CreatePaymentMethodDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID do customer no Stripe' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentMethodDto.prototype, "stripeCustomerId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Tipo do método de pagamento' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentMethodDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Marca do cartão', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentMethodDto.prototype, "cardBrand", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Últimos 4 dígitos do cartão', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentMethodDto.prototype, "cardLast4", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Mês de expiração do cartão', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreatePaymentMethodDto.prototype, "cardExpMonth", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Ano de expiração do cartão', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreatePaymentMethodDto.prototype, "cardExpYear", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Se é o método padrão', required: false, default: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreatePaymentMethodDto.prototype, "isDefault", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Metadados adicionais', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreatePaymentMethodDto.prototype, "metadata", void 0);
class UpdatePaymentMethodDto {
}
exports.UpdatePaymentMethodDto = UpdatePaymentMethodDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Se é o método padrão', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdatePaymentMethodDto.prototype, "isDefault", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Metadados adicionais', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], UpdatePaymentMethodDto.prototype, "metadata", void 0);
class PaymentMethodParamsDto {
}
exports.PaymentMethodParamsDto = PaymentMethodParamsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID do método de pagamento' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaymentMethodParamsDto.prototype, "paymentMethodId", void 0);
class CustomerPaymentMethodsQueryDto {
}
exports.CustomerPaymentMethodsQueryDto = CustomerPaymentMethodsQueryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID do customer no Stripe' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CustomerPaymentMethodsQueryDto.prototype, "customerId", void 0);
//# sourceMappingURL=payment-method.dto.js.map