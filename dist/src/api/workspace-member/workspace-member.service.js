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
exports.WorkspaceMemberService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const email_service_1 = require("../../services/email.service");
const crypto_1 = require("crypto");
let WorkspaceMemberService = class WorkspaceMemberService {
    constructor(prisma, emailService) {
        this.prisma = prisma;
        this.emailService = emailService;
    }
    addMember(createDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 [WorkspaceMemberService] Adicionando membro ao workspace');
            console.log('📋 [WorkspaceMemberService] Dados:', createDto);
            console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);
            const workspace = yield this.prisma.workspace.findUnique({
                where: { id: createDto.workspaceId },
                include: { members: true },
            });
            if (!workspace) {
                console.log('❌ [WorkspaceMemberService] Workspace não encontrado:', createDto.workspaceId);
                throw new common_1.NotFoundException('Workspace não encontrado');
            }
            const currentMember = workspace.members.find((member) => member.profileId === currentUserId);
            if (!currentMember || currentMember.role !== 'ADMIN') {
                console.log('❌ [WorkspaceMemberService] Usuário sem permissão para adicionar membros');
                throw new common_1.ForbiddenException('Você não tem permissão para adicionar membros a este workspace');
            }
            const profile = yield this.prisma.profile.findUnique({
                where: { id: createDto.profileId },
            });
            if (!profile) {
                console.log('❌ [WorkspaceMemberService] Perfil não encontrado:', createDto.profileId);
                throw new common_1.NotFoundException('Perfil não encontrado');
            }
            const existingMember = yield this.prisma.workspaceMember.findUnique({
                where: {
                    profileId_workspaceId: {
                        profileId: createDto.profileId,
                        workspaceId: createDto.workspaceId,
                    },
                },
            });
            if (existingMember) {
                console.log('❌ [WorkspaceMemberService] Membro já existe no workspace');
                throw new common_1.ConflictException('Este usuário já é membro deste workspace');
            }
            console.log('✅ [WorkspaceMemberService] Criando membro no banco de dados');
            const member = yield this.prisma.workspaceMember.create({
                data: {
                    profileId: createDto.profileId,
                    workspaceId: createDto.workspaceId,
                    role: createDto.role,
                    status: createDto.status === 'removed' ? 'REMOVED' : createDto.status,
                },
                include: {
                    profile: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            profilePicture: true,
                        },
                    },
                },
            });
            console.log('✅ [WorkspaceMemberService] Membro criado com sucesso:', member.id);
            return member;
        });
    }
    getMembers(workspaceId, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 [WorkspaceMemberService] Listando membros do workspace');
            console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
            console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);
            const workspace = yield this.prisma.workspace.findUnique({
                where: { id: workspaceId },
                include: { members: true },
            });
            if (!workspace) {
                console.log('❌ [WorkspaceMemberService] Workspace não encontrado:', workspaceId);
                throw new common_1.NotFoundException('Workspace não encontrado');
            }
            const currentMember = workspace.members.find((member) => member.profileId === currentUserId);
            if (!currentMember) {
                console.log('❌ [WorkspaceMemberService] Usuário não é membro do workspace');
                throw new common_1.ForbiddenException('Você não tem acesso a este workspace');
            }
            const members = yield this.prisma.workspaceMember.findMany({
                where: { workspaceId },
                include: {
                    profile: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            profilePicture: true,
                        },
                    },
                },
                orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
            });
            console.log('✅ [WorkspaceMemberService] Membros encontrados:', members.length);
            return members;
        });
    }
    removeMember(workspaceId, memberId, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 [WorkspaceMemberService] Removendo membro do workspace');
            console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
            console.log('👤 [WorkspaceMemberService] Member ID:', memberId);
            console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);
            const workspace = yield this.prisma.workspace.findUnique({
                where: { id: workspaceId },
                include: { members: true },
            });
            if (!workspace) {
                console.log('❌ [WorkspaceMemberService] Workspace não encontrado:', workspaceId);
                throw new common_1.NotFoundException('Workspace não encontrado');
            }
            const currentMember = workspace.members.find((member) => member.profileId === currentUserId);
            if (!currentMember || currentMember.role !== 'ADMIN') {
                console.log('❌ [WorkspaceMemberService] Usuário sem permissão para remover membros');
                throw new common_1.ForbiddenException('Você não tem permissão para remover membros deste workspace');
            }
            const memberToRemove = yield this.prisma.workspaceMember.findUnique({
                where: { id: memberId },
                include: { profile: true },
            });
            if (!memberToRemove) {
                console.log('❌ [WorkspaceMemberService] Membro não encontrado:', memberId);
                throw new common_1.NotFoundException('Membro não encontrado');
            }
            if (memberToRemove.workspaceId !== workspaceId) {
                console.log('❌ [WorkspaceMemberService] Membro não pertence ao workspace');
                throw new common_1.NotFoundException('Membro não pertence a este workspace');
            }
            if (memberToRemove.profileId === currentUserId) {
                const adminMembers = workspace.members.filter((member) => member.role === 'ADMIN');
                if (adminMembers.length === 1) {
                    console.log('❌ [WorkspaceMemberService] Não é possível remover o único admin do workspace');
                    throw new common_1.ForbiddenException('Não é possível remover o único administrador do workspace');
                }
            }
            console.log('✅ [WorkspaceMemberService] Removendo membro do banco de dados');
            yield this.prisma.workspaceMember.delete({
                where: { id: memberId },
            });
            console.log('✅ [WorkspaceMemberService] Membro removido com sucesso');
            return { message: 'Membro removido com sucesso' };
        });
    }
    inviteMember(workspaceId, email, role, message, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 [WorkspaceMemberService] Enviando convite para membro');
            console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
            console.log('📧 [WorkspaceMemberService] Email:', email);
            console.log('👤 [WorkspaceMemberService] Role:', role);
            console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);
            const workspace = yield this.prisma.workspace.findUnique({
                where: { id: workspaceId },
                include: { members: true },
            });
            if (!workspace) {
                console.log('❌ [WorkspaceMemberService] Workspace não encontrado:', workspaceId);
                throw new common_1.NotFoundException('Workspace não encontrado');
            }
            if (currentUserId) {
                const currentMember = workspace.members.find((member) => member.profileId === currentUserId);
                if (!currentMember || currentMember.role !== 'ADMIN') {
                    console.log('❌ [WorkspaceMemberService] Usuário sem permissão para convidar membros');
                    throw new common_1.ForbiddenException('Você não tem permissão para convidar membros para este workspace');
                }
            }
            const existingProfile = yield this.prisma.profile.findFirst({
                where: { email },
            });
            if (existingProfile) {
                const existingMember = yield this.prisma.workspaceMember.findUnique({
                    where: {
                        profileId_workspaceId: {
                            profileId: existingProfile.id,
                            workspaceId,
                        },
                    },
                });
                if (existingMember) {
                    console.log('❌ [WorkspaceMemberService] Usuário já é membro do workspace');
                    throw new common_1.ConflictException('Este usuário já é membro deste workspace');
                }
                console.log('✅ [WorkspaceMemberService] Adicionando usuário existente ao workspace');
                const member = yield this.prisma.workspaceMember.create({
                    data: {
                        profileId: existingProfile.id,
                        workspaceId,
                        role,
                        status: 'ACTIVE',
                    },
                    include: {
                        profile: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                profilePicture: true,
                            },
                        },
                    },
                });
                console.log('✅ [WorkspaceMemberService] Membro adicionado com sucesso:', member.id);
                return {
                    member,
                    type: 'existing_user',
                    message: 'Usuário adicionado ao workspace com sucesso',
                };
            }
            console.log('✅ [WorkspaceMemberService] Verificando convites existentes...');
            const existingInvite = yield this.prisma.workspaceInvite.findUnique({
                where: {
                    email_workspaceId: {
                        email,
                        workspaceId,
                    },
                },
            });
            if (existingInvite) {
                console.log('📧 [WorkspaceMemberService] Convite existente encontrado:', existingInvite.status);
                if (existingInvite.status === 'PENDING') {
                    return {
                        invite: existingInvite,
                        type: 'existing_pending',
                        message: 'Já existe um convite pendente para este email. Use o botão "Reenviar" para enviar novamente.',
                    };
                }
                if (existingInvite.status === 'ACCEPTED') {
                    throw new common_1.ConflictException('Este usuário já foi convidado e aceitou o convite');
                }
                console.log('🔄 [WorkspaceMemberService] Convite expirado/cancelado, criando novo...');
            }
            console.log('✅ [WorkspaceMemberService] Criando convite para novo usuário');
            const inviteToken = (0, crypto_1.randomUUID)();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);
            const invite = yield this.prisma.workspaceInvite.create({
                data: {
                    email,
                    workspaceId,
                    role,
                    status: 'PENDING',
                    token: inviteToken,
                    expiresAt,
                    message,
                    invitedById: currentUserId || '',
                },
            });
            const workspaceInfo = yield this.prisma.workspace.findUnique({
                where: { id: workspaceId },
                select: { name: true, slug: true },
            });
            const inviterInfo = yield this.prisma.profile.findUnique({
                where: { id: currentUserId || '' },
                select: { name: true },
            });
            const emailSent = yield this.emailService.sendWorkspaceInvite({
                email,
                workspaceName: (workspaceInfo === null || workspaceInfo === void 0 ? void 0 : workspaceInfo.name) || 'Workspace',
                inviterName: (inviterInfo === null || inviterInfo === void 0 ? void 0 : inviterInfo.name) || 'Usuário',
                inviteUrl: inviteToken,
                role,
                message,
            });
            if (!emailSent) {
                yield this.prisma.workspaceInvite.delete({
                    where: { id: invite.id },
                });
                throw new Error('Falha ao enviar email de convite');
            }
            console.log('✅ [WorkspaceMemberService] Convite criado e email enviado com sucesso');
            return {
                invite,
                type: 'new_user',
                message: 'Convite enviado com sucesso. O usuário receberá um email para se cadastrar.',
            };
        });
    }
    resendInvite(inviteId, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 [WorkspaceMemberService] Reenviando convite:', inviteId);
            console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);
            try {
                const invite = yield this.prisma.workspaceInvite.findUnique({
                    where: { id: inviteId },
                    include: {
                        workspace: {
                            select: { name: true, slug: true },
                        },
                        invitedBy: {
                            select: { name: true },
                        },
                    },
                });
                if (!invite) {
                    console.log('❌ [WorkspaceMemberService] Convite não encontrado');
                    throw new common_1.NotFoundException('Convite não encontrado');
                }
                const currentMember = yield this.prisma.workspaceMember.findUnique({
                    where: {
                        profileId_workspaceId: {
                            profileId: currentUserId,
                            workspaceId: invite.workspaceId,
                        },
                    },
                });
                if (!currentMember || currentMember.role !== 'ADMIN') {
                    console.log('❌ [WorkspaceMemberService] Usuário sem permissão para reenviar convite');
                    throw new common_1.ForbiddenException('Você não tem permissão para reenviar convites neste workspace');
                }
                if (invite.status !== 'PENDING') {
                    console.log('❌ [WorkspaceMemberService] Convite não está mais pendente:', invite.status);
                    throw new common_1.BadRequestException('Este convite não está mais pendente');
                }
                if (invite.expiresAt < new Date()) {
                    console.log('❌ [WorkspaceMemberService] Convite expirado');
                    throw new common_1.BadRequestException('Este convite expirou');
                }
                const emailSent = yield this.emailService.sendWorkspaceInvite({
                    email: invite.email,
                    workspaceName: invite.workspace.name,
                    inviterName: invite.invitedBy.name,
                    inviteUrl: invite.token,
                    role: invite.role,
                    message: invite.message || undefined,
                });
                if (!emailSent) {
                    console.log('❌ [WorkspaceMemberService] Falha ao reenviar email');
                    throw new Error('Falha ao reenviar email de convite');
                }
                const updatedInvite = yield this.prisma.workspaceInvite.update({
                    where: { id: inviteId },
                    data: {
                        updatedAt: new Date(),
                    },
                });
                console.log('✅ [WorkspaceMemberService] Convite reenviado com sucesso');
                return {
                    invite: updatedInvite,
                    message: 'Convite reenviado com sucesso.',
                };
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberService] Erro ao reenviar convite:', error);
                throw error;
            }
        });
    }
    getPendingInvites(workspaceId, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📧 [WorkspaceMemberService] Buscando convites pendentes');
            console.log('📋 [WorkspaceMemberService] Workspace ID:', workspaceId);
            console.log('👤 [WorkspaceMemberService] Usuário atual:', currentUserId);
            try {
                const currentMember = yield this.prisma.workspaceMember.findUnique({
                    where: {
                        profileId_workspaceId: {
                            profileId: currentUserId,
                            workspaceId,
                        },
                    },
                });
                if (!currentMember || currentMember.role !== 'ADMIN') {
                    console.log('❌ [WorkspaceMemberService] Usuário sem permissão para ver convites');
                    throw new common_1.ForbiddenException('Você não tem permissão para ver convites neste workspace');
                }
                const invites = yield this.prisma.workspaceInvite.findMany({
                    where: {
                        workspaceId,
                        status: 'PENDING',
                        expiresAt: {
                            gt: new Date(),
                        },
                    },
                    include: {
                        invitedBy: {
                            select: {
                                name: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                });
                console.log('✅ [WorkspaceMemberService] Convites pendentes encontrados:', invites.length);
                return invites;
            }
            catch (error) {
                console.error('❌ [WorkspaceMemberService] Erro ao buscar convites pendentes:', error);
                throw error;
            }
        });
    }
};
exports.WorkspaceMemberService = WorkspaceMemberService;
exports.WorkspaceMemberService = WorkspaceMemberService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], WorkspaceMemberService);
//# sourceMappingURL=workspace-member.service.js.map