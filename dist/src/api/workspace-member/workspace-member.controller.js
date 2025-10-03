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
exports.WorkspaceMemberController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const workspace_member_service_1 = require("./workspace-member.service");
const zod_1 = require("zod");
const CreateWorkspaceMemberSchema = zod_1.z.object({
    profileId: zod_1.z.string().uuid('ID do perfil deve ser um UUID válido'),
    role: zod_1.z.enum(['ADMIN', 'EDITOR', 'VIEWER']).default('EDITOR'),
    status: zod_1.z
        .enum(['ACTIVE', 'PENDING', 'SUSPENDED', 'removed'])
        .default('PENDING'),
});
const WorkspaceIdParamSchema = zod_1.z.object({
    workspaceId: zod_1.z.string().uuid('ID do workspace deve ser um UUID válido'),
});
const MemberIdParamSchema = zod_1.z.object({
    workspaceId: zod_1.z.string().uuid('ID do workspace deve ser um UUID válido'),
    memberId: zod_1.z.string().uuid('ID do membro deve ser um UUID válido'),
});
let WorkspaceMemberController = class WorkspaceMemberController {
    constructor(workspaceMemberService) {
        this.workspaceMemberService = workspaceMemberService;
    }
    addMember(params, body, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('👥 [WorkspaceMemberController] Adicionando membro ao workspace');
                console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
                console.log('📦 [WorkspaceMemberController] Body:', body);
                console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);
                const { workspaceId } = WorkspaceIdParamSchema.parse(params);
                const validatedData = CreateWorkspaceMemberSchema.parse(body);
                const createDto = {
                    workspaceId,
                    profileId: validatedData.profileId,
                    role: validatedData.role,
                    status: validatedData.status,
                };
                console.log('✅ [WorkspaceMemberController] Dados validados:', createDto);
                const result = yield this.workspaceMemberService.addMember(createDto, payload.sub);
                console.log('✅ [WorkspaceMemberController] Membro adicionado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberController] Erro ao adicionar membro:', error);
                if (error instanceof zod_1.z.ZodError) {
                    throw new common_1.BadRequestException({
                        message: 'Dados de entrada inválidos',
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
    getMembers(params, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('👥 [WorkspaceMemberController] Listando membros do workspace');
                console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
                console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);
                const { workspaceId } = WorkspaceIdParamSchema.parse(params);
                const members = yield this.workspaceMemberService.getMembers(workspaceId, payload.sub);
                console.log('✅ [WorkspaceMemberController] Membros encontrados:', members.length);
                return members;
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberController] Erro ao listar membros:', error);
                throw error;
            }
        });
    }
    removeMember(params, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('👥 [WorkspaceMemberController] Removendo membro do workspace');
                console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
                console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);
                const { workspaceId, memberId } = MemberIdParamSchema.parse(params);
                yield this.workspaceMemberService.removeMember(workspaceId, memberId, payload.sub);
                console.log('✅ [WorkspaceMemberController] Membro removido com sucesso');
                return { message: 'Membro removido com sucesso' };
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberController] Erro ao remover membro:', error);
                throw error;
            }
        });
    }
    getPendingInvites(params, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📧 [WorkspaceMemberController] Listando convites pendentes');
                console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
                console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);
                const { workspaceId } = WorkspaceIdParamSchema.parse(params);
                const invites = yield this.workspaceMemberService.getPendingInvites(workspaceId, payload.sub);
                console.log('✅ [WorkspaceMemberController] Convites pendentes encontrados:', invites.length);
                return invites;
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberController] Erro ao listar convites:', error);
                throw error;
            }
        });
    }
    inviteMember(params, body, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📧 [WorkspaceMemberController] Enviando convite para membro');
                console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
                console.log('📦 [WorkspaceMemberController] Body:', body);
                console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);
                const { workspaceId } = WorkspaceIdParamSchema.parse(params);
                const InviteMemberSchema = zod_1.z.object({
                    email: zod_1.z.string().email('Email deve ser válido'),
                    role: zod_1.z.enum(['ADMIN', 'EDITOR', 'VIEWER']).default('EDITOR'),
                    message: zod_1.z.string().optional(),
                });
                const validatedData = InviteMemberSchema.parse(body);
                const result = yield this.workspaceMemberService.inviteMember(workspaceId, validatedData.email, validatedData.role, validatedData.message, payload.sub);
                console.log('✅ [WorkspaceMemberController] Convite enviado com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberController] Erro ao enviar convite:', error);
                if (error instanceof zod_1.z.ZodError) {
                    throw new common_1.BadRequestException({
                        message: 'Dados de entrada inválidos',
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
    resendInvite(params, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 [WorkspaceMemberController] Reenviando convite');
                console.log('📋 [WorkspaceMemberController] Parâmetros:', params);
                console.log('👤 [WorkspaceMemberController] Usuário atual:', payload.sub);
                const { inviteId } = params;
                const result = yield this.workspaceMemberService.resendInvite(inviteId, payload.sub);
                console.log('✅ [WorkspaceMemberController] Convite reenviado com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberController] Erro ao reenviar convite:', error);
                throw error;
            }
        });
    }
};
exports.WorkspaceMemberController = WorkspaceMemberController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceMemberController.prototype, "addMember", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceMemberController.prototype, "getMembers", null);
__decorate([
    (0, common_1.Delete)(':memberId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceMemberController.prototype, "removeMember", null);
__decorate([
    (0, common_1.Get)('invites'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceMemberController.prototype, "getPendingInvites", null);
__decorate([
    (0, common_1.Post)('invite'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceMemberController.prototype, "inviteMember", null);
__decorate([
    (0, common_1.Post)(':inviteId/resend'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceMemberController.prototype, "resendInvite", null);
exports.WorkspaceMemberController = WorkspaceMemberController = __decorate([
    (0, common_1.Controller)('workspaces/:workspaceId/members'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [workspace_member_service_1.WorkspaceMemberService])
], WorkspaceMemberController);
//# sourceMappingURL=workspace-member.controller.js.map