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
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let NotificationService = class NotificationService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Buscando notificações com query:', query);
                const { where, orderBy, take, skip, include } = query;
                const notifications = yield this.prisma.notification.findMany({
                    where,
                    orderBy: orderBy || { createdAt: 'desc' },
                    take: take || 50,
                    skip: skip || 0,
                    include: include || {
                        profile: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                profilePicture: true,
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
                console.log('✅ NotificationService - Notificações encontradas:', notifications.length);
                return notifications;
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao buscar notificações:', error);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Contando notificações');
                const { where } = query;
                const count = yield this.prisma.notification.count({
                    where,
                });
                console.log('✅ NotificationService - Total de notificações:', count);
                return count;
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao contar notificações:', error);
                throw error;
            }
        });
    }
    findOne(id, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Buscando notificação:', id);
                const notification = yield this.prisma.notification.findFirst({
                    where: {
                        id,
                        profileId: userId,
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
                        workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                });
                if (!notification) {
                    console.log('❌ NotificationService - Notificação não encontrada');
                    throw new common_1.NotFoundException('Notificação não encontrada');
                }
                console.log('✅ NotificationService - Notificação encontrada');
                return notification;
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao buscar notificação:', error);
                throw error;
            }
        });
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Criando notificação:', data);
                const notification = yield this.prisma.notification.create({
                    data: {
                        type: data.type,
                        title: data.title,
                        message: data.message,
                        profileId: data.profileId,
                        workspaceId: data.workspaceId,
                        data: data.data || {},
                        isRead: false,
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
                        workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                });
                console.log('✅ NotificationService - Notificação criada:', notification.id);
                return notification;
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao criar notificação:', error);
                throw error;
            }
        });
    }
    update(id, data, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Atualizando notificação:', id);
                const existingNotification = yield this.prisma.notification.findFirst({
                    where: {
                        id,
                        profileId: userId,
                    },
                });
                if (!existingNotification) {
                    console.log('❌ NotificationService - Notificação não encontrada');
                    throw new common_1.NotFoundException('Notificação não encontrada');
                }
                const notification = yield this.prisma.notification.update({
                    where: { id },
                    data: Object.assign(Object.assign({}, data), { updatedAt: new Date() }),
                    include: {
                        profile: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                profilePicture: true,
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
                console.log('✅ NotificationService - Notificação atualizada');
                return notification;
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao atualizar notificação:', error);
                throw error;
            }
        });
    }
    markAsRead(id, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Marcando notificação como lida:', id);
                const existingNotification = yield this.prisma.notification.findFirst({
                    where: {
                        id,
                        profileId: userId,
                    },
                });
                if (!existingNotification) {
                    console.log('❌ NotificationService - Notificação não encontrada');
                    throw new common_1.NotFoundException('Notificação não encontrada');
                }
                const notification = yield this.prisma.notification.update({
                    where: { id },
                    data: {
                        isRead: true,
                        updatedAt: new Date(),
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
                        workspace: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                });
                console.log('✅ NotificationService - Notificação marcada como lida');
                return notification;
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao marcar notificação como lida:', error);
                throw error;
            }
        });
    }
    markAllAsRead(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Marcando todas as notificações como lidas');
                const result = yield this.prisma.notification.updateMany({
                    where: {
                        profileId: userId,
                        isRead: false,
                    },
                    data: {
                        isRead: true,
                        updatedAt: new Date(),
                    },
                });
                console.log('✅ NotificationService - Notificações marcadas como lidas:', result.count);
                return { updatedCount: result.count };
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao marcar todas as notificações como lidas:', error);
                throw error;
            }
        });
    }
    remove(id, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Deletando notificação:', id);
                const existingNotification = yield this.prisma.notification.findFirst({
                    where: {
                        id,
                        profileId: userId,
                    },
                });
                if (!existingNotification) {
                    console.log('❌ NotificationService - Notificação não encontrada');
                    throw new common_1.NotFoundException('Notificação não encontrada');
                }
                yield this.prisma.notification.delete({
                    where: { id },
                });
                console.log('✅ NotificationService - Notificação deletada');
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao deletar notificação:', error);
                throw error;
            }
        });
    }
    createAgentCreatedNotification(workspaceId, profileId, agentName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Criando notificação de agente criado');
                return yield this.create({
                    type: 'agent_created',
                    title: 'Novo agente criado',
                    message: `Agente "${agentName}" foi criado com sucesso`,
                    profileId,
                    workspaceId,
                    data: {
                        agentName,
                        action: 'created',
                    },
                });
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao criar notificação de agente:', error);
                throw error;
            }
        });
    }
    createProjectUpdatedNotification(workspaceId, profileId, projectName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Criando notificação de project atualizado');
                return yield this.create({
                    type: 'project_updated',
                    title: 'Project atualizado',
                    message: `Project "${projectName}" foi modificado`,
                    profileId,
                    workspaceId,
                    data: {
                        projectName,
                        action: 'updated',
                    },
                });
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao criar notificação de project:', error);
                throw error;
            }
        });
    }
    createContactAddedNotification(workspaceId, profileId, contactName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Criando notificação de contato adicionado');
                return yield this.create({
                    type: 'contact_added',
                    title: 'Novo contato adicionado',
                    message: `Contato "${contactName}" foi adicionado ao workspace`,
                    profileId,
                    workspaceId,
                    data: {
                        contactName,
                        action: 'added',
                    },
                });
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao criar notificação de contato:', error);
                throw error;
            }
        });
    }
    createFlowCreatedNotification(workspaceId, profileId, flowName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔔 NotificationService - Criando notificação de flow criado');
                return yield this.create({
                    type: 'flow_created',
                    title: 'Novo flow criado',
                    message: `Flow "${flowName}" foi criado com sucesso`,
                    profileId,
                    workspaceId,
                    data: {
                        flowName,
                        action: 'created',
                    },
                });
            }
            catch (error) {
                console.error('❌ NotificationService - Erro ao criar notificação de flow:', error);
                throw error;
            }
        });
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationService);
//# sourceMappingURL=notification.service.js.map