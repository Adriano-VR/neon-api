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
exports.WorkspaceInviteService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let WorkspaceInviteService = class WorkspaceInviteService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    getInviteByToken(token) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [WorkspaceInviteService] Buscando convite por token:', token);
            try {
                const invite = yield this.prisma.workspaceInvite.findUnique({
                    where: { token },
                    include: {
                        workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                        invitedBy: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                });
                if (!invite) {
                    console.log('❌ [WorkspaceInviteService] Convite não encontrado');
                    throw new common_1.NotFoundException('Convite não encontrado');
                }
                if (invite.expiresAt < new Date()) {
                    console.log('❌ [WorkspaceInviteService] Convite expirado');
                    throw new common_1.BadRequestException('Este convite expirou');
                }
                console.log('✅ [WorkspaceInviteService] Convite encontrado:', invite.id);
                return {
                    id: invite.id,
                    email: invite.email,
                    workspaceId: invite.workspaceId,
                    workspaceName: invite.workspace.name,
                    role: invite.role,
                    message: invite.message,
                    inviterName: invite.invitedBy.name,
                    expiresAt: invite.expiresAt.toISOString(),
                    status: invite.status,
                    workspace: invite.workspace,
                };
            }
            catch (error) {
                console.error('❌ [WorkspaceInviteService] Erro ao buscar convite:', error);
                throw error;
            }
        });
    }
    acceptInvite(token, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✅ [WorkspaceInviteService] Aceitando convite');
            console.log('🔑 [WorkspaceInviteService] Token:', token);
            console.log('👤 [WorkspaceInviteService] Usuário atual:', currentUserId);
            try {
                const invite = yield this.prisma.workspaceInvite.findUnique({
                    where: { token },
                    include: {
                        workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                });
                if (!invite) {
                    console.log('❌ [WorkspaceInviteService] Convite não encontrado');
                    throw new common_1.NotFoundException('Convite não encontrado');
                }
                if (invite.expiresAt < new Date()) {
                    console.log('❌ [WorkspaceInviteService] Convite expirado');
                    throw new common_1.BadRequestException('Este convite expirou');
                }
                if (invite.status === 'ACCEPTED') {
                    console.log('❌ [WorkspaceInviteService] Convite já foi aceito');
                    throw new common_1.ConflictException('Este convite já foi aceito');
                }
                const existingMember = yield this.prisma.workspaceMember.findUnique({
                    where: {
                        profileId_workspaceId: {
                            profileId: currentUserId,
                            workspaceId: invite.workspaceId,
                        },
                    },
                });
                if (existingMember) {
                    console.log('❌ [WorkspaceInviteService] Usuário já é membro do workspace');
                    throw new common_1.ConflictException('Você já é membro deste workspace');
                }
                const userProfile = yield this.prisma.profile.findUnique({
                    where: { id: currentUserId },
                });
                if (!userProfile) {
                    console.log('❌ [WorkspaceInviteService] Perfil do usuário não encontrado');
                    throw new common_1.NotFoundException('Perfil do usuário não encontrado');
                }
                if (invite.email !== userProfile.email) {
                    console.log('❌ [WorkspaceInviteService] Email não corresponde');
                    console.log('📧 [WorkspaceInviteService] Email do convite:', invite.email);
                    console.log('📧 [WorkspaceInviteService] Email do usuário:', userProfile.email);
                    throw new common_1.BadRequestException('Este convite não é para o seu email');
                }
                const result = yield this.prisma.$transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                    const member = yield tx.workspaceMember.create({
                        data: {
                            profileId: currentUserId,
                            workspaceId: invite.workspaceId,
                            role: invite.role,
                            status: 'ACTIVE',
                        },
                        include: {
                            profile: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                            workspace: {
                                select: {
                                    id: true,
                                    name: true,
                                    slug: true,
                                },
                            },
                        },
                    });
                    yield tx.workspaceInvite.update({
                        where: { id: invite.id },
                        data: {
                            status: 'ACCEPTED',
                            updatedAt: new Date(),
                        },
                    });
                    return member;
                }));
                console.log('✅ [WorkspaceInviteService] Convite aceito com sucesso');
                console.log('👥 [WorkspaceInviteService] Membro criado:', result.id);
                return {
                    success: true,
                    message: 'Convite aceito com sucesso',
                    member: {
                        id: result.id,
                        role: result.role,
                        status: result.status,
                    },
                    workspace: result.workspace,
                };
            }
            catch (error) {
                console.error('❌ [WorkspaceInviteService] Erro ao aceitar convite:', error);
                throw error;
            }
        });
    }
};
exports.WorkspaceInviteService = WorkspaceInviteService;
exports.WorkspaceInviteService = WorkspaceInviteService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WorkspaceInviteService);
//# sourceMappingURL=workspace-invite.service.js.map