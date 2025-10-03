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
var WidgetChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WidgetChatService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const chat_service_1 = require("../chat/chat.service");
const widget_contact_service_1 = require("./widget-contact.service");
let WidgetChatService = WidgetChatService_1 = class WidgetChatService {
    constructor(prisma, chatService, widgetContactService) {
        this.prisma = prisma;
        this.chatService = chatService;
        this.widgetContactService = widgetContactService;
        this.logger = new common_1.Logger(WidgetChatService_1.name);
    }
    processWidgetChat(request, req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            try {
                this.logger.log('🎨 WidgetChatService - Iniciando processamento do chat:', {
                    agentId: request.agentId,
                    userId: request.userId,
                    messageLength: (_a = request.message) === null || _a === void 0 ? void 0 : _a.length,
                    hasThreadId: !!request.threadId,
                });
                const { message, agentId, userId, threadId } = request;
                if (!message || !agentId || !userId) {
                    throw new Error('Mensagem, agentId e userId são obrigatórios');
                }
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        status: true,
                        framework: true,
                        workspaceId: true,
                    },
                });
                if (!agent) {
                    throw new common_1.NotFoundException(`Agente com ID ${agentId} não encontrado`);
                }
                if (agent.status !== 'ACTIVE') {
                    throw new Error('Agente não está ativo');
                }
                this.logger.log('✅ WidgetChatService - Agente validado:', {
                    id: agent.id,
                    name: agent.name,
                    framework: agent.framework,
                });
                const ipAddress = req.ip ||
                    ((_b = req.connection) === null || _b === void 0 ? void 0 : _b.remoteAddress) ||
                    req.headers['x-forwarded-for'] ||
                    req.headers['x-real-ip'] ||
                    '127.0.0.1';
                const userAgent = req.headers['user-agent'];
                const referrer = req.headers['referer'] || req.headers['referrer'];
                const visitorFingerprint = userId;
                this.logger.log('🔧 WidgetChatService - Dados para criação de contato:', {
                    agentId,
                    userId,
                    ipAddress,
                    userAgent: (userAgent === null || userAgent === void 0 ? void 0 : userAgent.substring(0, 50)) + '...',
                    referrer,
                    visitorFingerprint,
                    isWidget: request.isWidget,
                });
                const widgetContact = yield this.widgetContactService.createOrUpdateContact({
                    agentId,
                    userId,
                    ipAddress,
                    userAgent,
                    referrer,
                    metadata: {
                        isWidget: request.isWidget,
                        visitorFingerprint,
                        timestamp: new Date().toISOString(),
                    },
                });
                this.logger.log('👤 WidgetChatService - Contato processado:', {
                    contactId: widgetContact.id,
                    agentId: widgetContact.agentId,
                    userId: widgetContact.userId,
                    ipAddress: widgetContact.ipAddress,
                    visitCount: widgetContact.visitCount,
                });
                const tempUser = yield this.createOrGetTempUser(userId, agent.workspaceId || '');
                let thread;
                let isNewThread = false;
                if (threadId) {
                    thread = yield this.prisma.thread.findUnique({
                        where: { id: threadId },
                        include: {
                            members: true,
                            agents: true,
                        },
                    });
                    if (!thread) {
                        this.logger.log('⚠️ Thread não encontrada, criando nova');
                        thread = yield this.createWidgetThread(agentId, tempUser.id, widgetContact.id);
                        isNewThread = true;
                    }
                }
                else {
                    const existingThread = yield this.prisma.thread.findFirst({
                        where: {
                            agents: {
                                some: {
                                    id: agentId,
                                },
                            },
                            members: {
                                some: {
                                    entity: 'CONTACT',
                                    entityId: widgetContact.id,
                                },
                            },
                        },
                        include: {
                            members: true,
                            agents: true,
                        },
                        orderBy: {
                            updatedAt: 'desc',
                        },
                    });
                    if (existingThread) {
                        this.logger.log('🔄 Thread existente encontrada para o contato:', existingThread.id);
                        thread = existingThread;
                        isNewThread = false;
                    }
                    else {
                        thread = yield this.createWidgetThread(agentId, tempUser.id, widgetContact.id);
                        isNewThread = true;
                    }
                }
                this.logger.log('🧵 WidgetChatService - Thread processada:', {
                    id: thread.id,
                    title: thread.title,
                    membersCount: thread.members.length,
                    members: thread.members.map((m) => ({
                        id: m.id,
                        entity: m.entity,
                        entityId: m.entityId,
                        status: m.status,
                        metadata: m.metadata,
                    })),
                    agentsCount: ((_c = thread.agents) === null || _c === void 0 ? void 0 : _c.length) || 0,
                    agents: ((_d = thread.agents) === null || _d === void 0 ? void 0 : _d.map((a) => ({ id: a.id, name: a.name }))) || [],
                });
                if (isNewThread) {
                    res.write(`data: ${JSON.stringify({ type: 'thread_created', threadId: thread.id })}\n\n`);
                }
                yield this.processAgentResponse(message, agentId, widgetContact.id, thread.id, res, widgetContact.id);
            }
            catch (error) {
                this.logger.error('❌ WidgetChatService - Erro no processamento:', error);
                throw error;
            }
        });
    }
    createOrGetTempUser(userId, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('🔍 WidgetChatService - Iniciando criação/busca de usuário:', userId);
                let user = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!user) {
                    this.logger.log('🆕 WidgetChatService - Usuário não encontrado, criando novo');
                    const uniqueUsername = `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                    this.logger.log('🔧 WidgetChatService - Dados para criação:', {
                        id: userId,
                        username: uniqueUsername,
                        email: `widget-${userId}@temp.local`,
                    });
                    user = yield this.prisma.profile.upsert({
                        where: { id: userId },
                        create: {
                            id: userId,
                            name: `Widget User ${userId.substring(0, 8)}`,
                            email: `widget-${userId}@temp.local`,
                            username: uniqueUsername,
                            role: 'VIEWER',
                            emailConfirmed: false,
                        },
                        update: {},
                    });
                    this.logger.log('👤 WidgetChatService - Usuário processado:', user.id);
                }
                else {
                    this.logger.log('✅ WidgetChatService - Usuário existente encontrado:', user.id);
                }
                const workspaceMember = yield this.prisma.workspaceMember.findUnique({
                    where: {
                        profileId_workspaceId: {
                            profileId: userId,
                            workspaceId: workspaceId,
                        },
                    },
                });
                if (!workspaceMember) {
                    yield this.prisma.workspaceMember.create({
                        data: {
                            profileId: userId,
                            workspaceId: workspaceId,
                            role: 'VIEWER',
                        },
                    });
                    this.logger.log('🏢 WidgetChatService - Usuário adicionado ao workspace');
                }
                return user;
            }
            catch (error) {
                this.logger.error('❌ WidgetChatService - Erro ao criar/buscar usuário:', error);
                throw error;
            }
        });
    }
    createWidgetThread(agentId, userId, widgetContactId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const thread = yield this.prisma.thread.create({
                    data: {
                        title: `Widget Chat - ${new Date().toLocaleString()}`,
                        type: 'CONVERSATION',
                        status: 'ACTIVE',
                        metadata: {
                            source: 'widget',
                            widgetContactId,
                            createdAt: new Date().toISOString(),
                        },
                        agents: {
                            connect: {
                                id: agentId,
                            },
                        },
                        members: {
                            create: [
                                {
                                    entity: 'AGENT',
                                    entityId: agentId,
                                    status: 'ACTIVE',
                                    metadata: {
                                        agentId,
                                        source: 'widget',
                                    },
                                },
                                {
                                    entity: 'CONTACT',
                                    entityId: widgetContactId,
                                    status: 'ACTIVE',
                                    metadata: {
                                        widgetContactId,
                                        userId,
                                        source: 'widget',
                                    },
                                },
                            ],
                        },
                    },
                    include: {
                        members: true,
                        agents: true,
                    },
                });
                this.logger.log('🧵 WidgetChatService - Thread criada:', {
                    threadId: thread.id,
                    membersCount: thread.members.length,
                    members: thread.members.map((m) => ({
                        entity: m.entity,
                        entityId: m.entityId,
                        status: m.status,
                    })),
                    agentsCount: thread.agents.length,
                    agents: thread.agents.map((a) => ({ id: a.id, name: a.name })),
                });
                yield this.prisma.dialog.create({
                    data: {
                        threadId: thread.id,
                        sender: {
                            entity: 'SYSTEM',
                            identifier: 'system',
                            name: 'Sistema',
                            app: 'WIDGET',
                        },
                        destination: {
                            entity: 'CONTACT',
                            identifier: widgetContactId,
                            name: 'Contato Widget',
                            app: 'WIDGET',
                        },
                        content: {
                            type: 'TEXT',
                            payload: {
                                text: 'Conversa iniciada via widget',
                            },
                        },
                        metadata: {
                            type: 'widget_thread_created',
                            agentId,
                            userId,
                            widgetContactId,
                            timestamp: new Date().toISOString(),
                        },
                        timestamp: new Date(),
                    },
                });
                return thread;
            }
            catch (error) {
                this.logger.error('❌ WidgetChatService - Erro ao criar thread:', error);
                throw error;
            }
        });
    }
    saveUserMessage(threadId, widgetContactId, agentId, message) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const widgetContact = yield this.prisma.widgetContact.findUnique({
                    where: { id: widgetContactId },
                    select: { userId: true, ipAddress: true },
                });
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    select: { name: true },
                });
                const dialog = yield this.prisma.dialog.create({
                    data: {
                        threadId,
                        sender: {
                            entity: 'CONTACT',
                            identifier: widgetContactId,
                            name: 'Contato Widget',
                            app: 'WIDGET',
                        },
                        destination: {
                            entity: 'AGENT',
                            identifier: agentId,
                            name: (agent === null || agent === void 0 ? void 0 : agent.name) || 'Agente',
                            app: 'AGENT',
                        },
                        content: {
                            type: 'TEXT',
                            payload: {
                                text: message,
                            },
                        },
                        metadata: {
                            widgetContactId,
                            userId: widgetContact === null || widgetContact === void 0 ? void 0 : widgetContact.userId,
                            agentId,
                            source: 'widget',
                            timestamp: new Date().toISOString(),
                        },
                        timestamp: new Date(),
                    },
                });
                this.logger.log('💬 WidgetChatService - Mensagem do usuário salva:', dialog.id);
                return dialog;
            }
            catch (error) {
                this.logger.error('❌ WidgetChatService - Erro ao salvar mensagem do usuário:', error);
                throw error;
            }
        });
    }
    processAgentResponse(message, agentId, userId, threadId, res, widgetContactId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('🤖 WidgetChatService - Processando resposta do agente');
                yield this.chatService.streamChatResponse(message, agentId, userId, res, threadId, true);
                this.logger.log('✅ WidgetChatService - Resposta do agente processada');
            }
            catch (error) {
                this.logger.error('❌ WidgetChatService - Erro ao processar resposta do agente:', error);
                const errorMessage = {
                    type: 'ERROR',
                    error: error.message || 'Erro interno do servidor',
                };
                res.write(`data: ${JSON.stringify(errorMessage)}\n\n`);
                res.end();
            }
        });
    }
};
exports.WidgetChatService = WidgetChatService;
exports.WidgetChatService = WidgetChatService = WidgetChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        chat_service_1.ChatService,
        widget_contact_service_1.WidgetContactService])
], WidgetChatService);
//# sourceMappingURL=widget-chat.service.js.map