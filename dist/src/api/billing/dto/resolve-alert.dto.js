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
exports.SubscriptionParamsDto = exports.WorkspaceParamsDto = exports.ResolveAlertParamsDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class ResolveAlertParamsDto {
}
exports.ResolveAlertParamsDto = ResolveAlertParamsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID do alerta a ser resolvido',
        example: '550e8400-e29b-41d4-a716-446655440001',
    }),
    (0, class_validator_1.IsUUID)('4', { message: 'alertId deve ser um UUID válido' }),
    __metadata("design:type", String)
], ResolveAlertParamsDto.prototype, "alertId", void 0);
class WorkspaceParamsDto {
}
exports.WorkspaceParamsDto = WorkspaceParamsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID do workspace',
        example: '550e8400-e29b-41d4-a716-446655440000',
    }),
    (0, class_validator_1.IsUUID)('4', { message: 'workspaceId deve ser um UUID válido' }),
    __metadata("design:type", String)
], WorkspaceParamsDto.prototype, "workspaceId", void 0);
class SubscriptionParamsDto {
}
exports.SubscriptionParamsDto = SubscriptionParamsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID da assinatura',
        example: 'sub_1234567890abcdef',
    }),
    (0, class_validator_1.IsUUID)('4', { message: 'subscriptionId deve ser um UUID válido' }),
    __metadata("design:type", String)
], SubscriptionParamsDto.prototype, "subscriptionId", void 0);
//# sourceMappingURL=resolve-alert.dto.js.map