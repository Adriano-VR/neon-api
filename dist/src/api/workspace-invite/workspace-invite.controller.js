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
exports.WorkspaceInviteController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const workspace_invite_service_1 = require("./workspace-invite.service");
const zod_1 = require("zod");
const TokenParamSchema = zod_1.z.object({
    token: zod_1.z.string().uuid('Token deve ser um UUID válido'),
});
let WorkspaceInviteController = class WorkspaceInviteController {
    constructor(workspaceInviteService) {
        this.workspaceInviteService = workspaceInviteService;
    }
    getInviteByToken(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 [WorkspaceInviteController] Buscando convite por token');
                console.log('📋 [WorkspaceInviteController] Parâmetros:', params);
                const { token } = TokenParamSchema.parse(params);
                const invite = yield this.workspaceInviteService.getInviteByToken(token);
                console.log('✅ [WorkspaceInviteController] Convite encontrado:', invite.id);
                return invite;
            }
            catch (error) {
                console.error('❌ [WorkspaceInviteController] Erro ao buscar convite:', error);
                if (error instanceof zod_1.z.ZodError) {
                    throw new common_1.BadRequestException({
                        message: 'Token inválido',
                        errors: error.errors.map((err) => ({
                            field: err.path.join('.'),
                            message: err.message,
                        })),
                    });
                }
                throw error;
            }
        });
    }
    acceptInvite(params, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('✅ [WorkspaceInviteController] Aceitando convite');
                console.log('📋 [WorkspaceInviteController] Parâmetros:', params);
                console.log('👤 [WorkspaceInviteController] Usuário atual:', payload.sub);
                const { token } = TokenParamSchema.parse(params);
                const result = yield this.workspaceInviteService.acceptInvite(token, payload.sub);
                console.log('✅ [WorkspaceInviteController] Convite aceito com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ [WorkspaceInviteController] Erro ao aceitar convite:', error);
                if (error instanceof zod_1.z.ZodError) {
                    throw new common_1.BadRequestException({
                        message: 'Token inválido',
                        errors: error.errors.map((err) => ({
                            field: err.path.join('.'),
                            message: err.message,
                        })),
                    });
                }
                throw error;
            }
        });
    }
};
exports.WorkspaceInviteController = WorkspaceInviteController;
__decorate([
    (0, common_1.Get)(':token'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspaceInviteController.prototype, "getInviteByToken", null);
__decorate([
    (0, common_1.Post)(':token/accept'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceInviteController.prototype, "acceptInvite", null);
exports.WorkspaceInviteController = WorkspaceInviteController = __decorate([
    (0, common_1.Controller)('workspace-invites'),
    __metadata("design:paramtypes", [workspace_invite_service_1.WorkspaceInviteService])
], WorkspaceInviteController);
//# sourceMappingURL=workspace-invite.controller.js.map