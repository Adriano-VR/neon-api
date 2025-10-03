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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappSessionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
let WhatsappSessionsController = class WhatsappSessionsController {
    constructor() { }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return {
                message: 'WhatsApp service is deprecated',
                status: 'deprecated',
                id,
            };
        });
    }
    update(id, updateData) {
        return __awaiter(this, void 0, void 0, function* () {
            return {
                message: 'WhatsApp service is deprecated',
                status: 'deprecated',
                id,
                updateData,
            };
        });
    }
    delete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return {
                message: 'WhatsApp service is deprecated',
                status: 'deprecated',
                id,
            };
        });
    }
};
exports.WhatsappSessionsController = WhatsappSessionsController;
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Obter sessão WhatsApp por ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'ID da sessão' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Sessão encontrada' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Sessão não encontrada' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WhatsappSessionsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar sessão WhatsApp' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'ID da sessão' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Sessão atualizada com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Sessão não encontrada' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WhatsappSessionsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Deletar sessão WhatsApp' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'ID da sessão' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Sessão deletada com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Sessão não encontrada' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WhatsappSessionsController.prototype, "delete", null);
exports.WhatsappSessionsController = WhatsappSessionsController = __decorate([
    (0, swagger_1.ApiTags)('WhatsApp Sessions'),
    (0, common_1.Controller)('whatsappSessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('api-key'),
    __metadata("design:paramtypes", [])
], WhatsappSessionsController);
//# sourceMappingURL=whatsapp-sessions.controller.js.map