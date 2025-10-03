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
exports.AlertsQueryDto = exports.BillingQueryDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class BillingQueryDto {
}
exports.BillingQueryDto = BillingQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'ID do workspace (opcional para filtrar planos)',
        example: '550e8400-e29b-41d4-a716-446655440000',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)('4', { message: 'workspaceId deve ser um UUID válido' }),
    __metadata("design:type", String)
], BillingQueryDto.prototype, "workspaceId", void 0);
class AlertsQueryDto {
}
exports.AlertsQueryDto = AlertsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filtrar alertas por status de resolução',
        example: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === 'true')
            return true;
        if (value === 'false')
            return false;
        return value;
    }),
    (0, class_validator_1.IsBoolean)({ message: 'isResolved deve ser um boolean' }),
    __metadata("design:type", Boolean)
], AlertsQueryDto.prototype, "isResolved", void 0);
//# sourceMappingURL=billing-query.dto.js.map