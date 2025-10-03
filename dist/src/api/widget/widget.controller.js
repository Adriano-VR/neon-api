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
exports.WidgetController = void 0;
const common_1 = require("@nestjs/common");
const widget_config_1 = require("./widget.config");
const prisma_service_1 = require("../../prisma/prisma.service");
const widget_contact_service_1 = require("./widget-contact.service");
let WidgetController = class WidgetController {
    constructor(prisma, widgetContactService) {
        this.prisma = prisma;
        this.widgetContactService = widgetContactService;
    }
    getWidgetConfig(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🎨 WidgetController - Buscando configurações do widget para agente:', agentId);
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        widget: true,
                    },
                });
                if (!agent) {
                    console.log('❌ WidgetController - Agente não encontrado:', agentId);
                    throw new common_1.NotFoundException(`Agente com ID ${agentId} não encontrado`);
                }
                const agentWidgetConfig = agent.widget || {};
                const widgetConfig = Object.assign(Object.assign({}, widget_config_1.DEFAULT_WIDGET_CONFIG), agentWidgetConfig);
                const response = {
                    agentId: agent.id,
                    agentName: agent.name,
                    agentSlug: agent.slug,
                    config: widgetConfig,
                    timestamp: new Date().toISOString(),
                };
                console.log('✅ WidgetController - Configurações retornadas com sucesso:', {
                    agentId: agent.id,
                    agentName: agent.name,
                    primaryColor: widgetConfig.primaryColor,
                });
                return response;
            }
            catch (error) {
                console.error('❌ WidgetController - Erro ao buscar configurações do widget:', error);
                throw error;
            }
        });
    }
    getWidgetContact(agentId, userId, ipAddress) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 WidgetController - Buscando contato existente:', {
                    agentId,
                    userId,
                    ipAddress,
                });
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    select: { id: true, name: true },
                });
                if (!agent) {
                    throw new common_1.NotFoundException(`Agente com ID ${agentId} não encontrado`);
                }
                let contact = null;
                if (userId) {
                    contact = yield this.widgetContactService.findContact(agentId, userId);
                    console.log('🔍 Busca por userId:', contact ? 'encontrado' : 'não encontrado');
                }
                if (!contact && ipAddress) {
                    contact = yield this.prisma.widgetContact.findFirst({
                        where: {
                            agentId,
                            ipAddress,
                        },
                        include: {
                            messages: {
                                orderBy: { timestamp: 'desc' },
                                take: 10,
                            },
                        },
                    });
                    console.log('🔍 Busca por IP:', contact ? 'encontrado' : 'não encontrado');
                }
                const response = {
                    agent: {
                        id: agent.id,
                        name: agent.name,
                    },
                    contact,
                    found: !!contact,
                    timestamp: new Date().toISOString(),
                };
                console.log('✅ WidgetController - Contato retornado:', {
                    found: !!contact,
                    contactId: (contact === null || contact === void 0 ? void 0 : contact.id) || null,
                });
                return response;
            }
            catch (error) {
                console.error('❌ WidgetController - Erro ao buscar contato:', error);
                throw error;
            }
        });
    }
    getWidgetHistory(agentId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📚 WidgetController - Buscando histórico do widget:', {
                    agentId,
                    userId,
                });
                let contact = null;
                contact = yield this.prisma.widgetContact.findUnique({
                    where: {
                        agentId_userId: {
                            agentId,
                            userId,
                        },
                    },
                    include: {
                        messages: {
                            orderBy: { timestamp: 'asc' },
                            take: 50,
                        },
                    },
                });
                if (!contact) {
                    console.log('🔍 WidgetController - Contato não encontrado por userId, buscando por IP...');
                    contact = yield this.prisma.widgetContact.findFirst({
                        where: {
                            agentId,
                            ipAddress: {
                                not: '127.0.0.1',
                            },
                        },
                        include: {
                            messages: {
                                orderBy: { timestamp: 'asc' },
                                take: 50,
                            },
                        },
                        orderBy: {
                            lastVisit: 'desc',
                        },
                    });
                }
                if (!contact) {
                    console.log('⚠️ WidgetController - Contato não encontrado');
                    return {
                        contact: null,
                        threads: [],
                        messages: [],
                        timestamp: new Date().toISOString(),
                    };
                }
                const threads = yield this.prisma.thread.findMany({
                    where: {
                        agents: {
                            some: {
                                id: agentId,
                            },
                        },
                        members: {
                            some: {
                                entity: 'CONTACT',
                                entityId: contact.id,
                            },
                        },
                    },
                    include: {
                        dialogs: {
                            orderBy: { timestamp: 'asc' },
                            take: 50,
                        },
                    },
                    orderBy: {
                        updatedAt: 'desc',
                    },
                });
                const messages = threads
                    .flatMap((thread) => thread.dialogs.map((dialog) => {
                    var _a, _b, _c;
                    return ({
                        id: dialog.id,
                        role: ((_a = dialog.sender) === null || _a === void 0 ? void 0 : _a.entity) === 'CONTACT'
                            ? 'USER'
                            : 'AGENT',
                        content: ((_c = (_b = dialog.content) === null || _b === void 0 ? void 0 : _b.payload) === null || _c === void 0 ? void 0 : _c.text) || '',
                        timestamp: dialog.timestamp || new Date(),
                        threadId: thread.id,
                    });
                }))
                    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
                const response = {
                    contact: {
                        id: contact.id,
                        userId: contact.userId,
                        visitCount: contact.visitCount,
                        lastVisit: contact.lastVisit,
                    },
                    threads: threads.map((thread) => ({
                        id: thread.id,
                        title: thread.title,
                        updatedAt: thread.updatedAt,
                    })),
                    messages,
                    messagesCount: messages.length,
                    timestamp: new Date().toISOString(),
                };
                console.log('✅ WidgetController - Histórico retornado:', {
                    contactId: contact.id,
                    threadsCount: threads.length,
                    messagesCount: messages.length,
                });
                return response;
            }
            catch (error) {
                console.error('❌ WidgetController - Erro ao buscar histórico:', error);
                throw error;
            }
        });
    }
    getWidgetContactDetails(agentId, contactId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 WidgetController - Buscando detalhes do contato:', {
                    agentId,
                    contactId,
                });
                const contact = yield this.prisma.widgetContact.findUnique({
                    where: { id: contactId },
                    include: {
                        messages: {
                            orderBy: { timestamp: 'desc' },
                            take: 20,
                        },
                    },
                });
                if (!contact) {
                    throw new common_1.NotFoundException(`Contato com ID ${contactId} não encontrado`);
                }
                const threads = yield this.prisma.thread.findMany({
                    where: {
                        agents: {
                            some: {
                                id: agentId,
                            },
                        },
                        members: {
                            some: {
                                entity: 'CONTACT',
                                entityId: contactId,
                            },
                        },
                    },
                    include: {
                        members: {
                            where: {
                                entity: 'CONTACT',
                                entityId: contactId,
                            },
                        },
                        agents: true,
                        dialogs: {
                            orderBy: { timestamp: 'desc' },
                            take: 10,
                        },
                    },
                    orderBy: {
                        updatedAt: 'desc',
                    },
                });
                const response = {
                    contact,
                    threads,
                    threadsCount: threads.length,
                    timestamp: new Date().toISOString(),
                };
                console.log('✅ WidgetController - Detalhes do contato retornados:', {
                    contactId: contact.id,
                    threadsCount: threads.length,
                });
                return response;
            }
            catch (error) {
                console.error('❌ WidgetController - Erro ao buscar detalhes do contato:', error);
                throw error;
            }
        });
    }
};
exports.WidgetController = WidgetController;
__decorate([
    (0, common_1.Get)(':agentId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Header)('Access-Control-Allow-Origin', '*'),
    (0, common_1.Header)('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS'),
    (0, common_1.Header)('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
    __param(0, (0, common_1.Param)('agentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WidgetController.prototype, "getWidgetConfig", null);
__decorate([
    (0, common_1.Get)(':agentId/contact'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Header)('Access-Control-Allow-Origin', '*'),
    (0, common_1.Header)('Access-Control-Allow-Methods', 'GET, OPTIONS'),
    (0, common_1.Header)('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
    __param(0, (0, common_1.Param)('agentId')),
    __param(1, (0, common_1.Query)('userId')),
    __param(2, (0, common_1.Query)('ipAddress')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], WidgetController.prototype, "getWidgetContact", null);
__decorate([
    (0, common_1.Get)(':agentId/history'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Header)('Access-Control-Allow-Origin', '*'),
    (0, common_1.Header)('Access-Control-Allow-Methods', 'GET, OPTIONS'),
    (0, common_1.Header)('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
    __param(0, (0, common_1.Param)('agentId')),
    __param(1, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WidgetController.prototype, "getWidgetHistory", null);
__decorate([
    (0, common_1.Get)(':agentId/contact/:contactId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Header)('Access-Control-Allow-Origin', '*'),
    (0, common_1.Header)('Access-Control-Allow-Methods', 'GET, OPTIONS'),
    (0, common_1.Header)('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
    __param(0, (0, common_1.Param)('agentId')),
    __param(1, (0, common_1.Param)('contactId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WidgetController.prototype, "getWidgetContactDetails", null);
exports.WidgetController = WidgetController = __decorate([
    (0, common_1.Controller)('widget'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        widget_contact_service_1.WidgetContactService])
], WidgetController);
//# sourceMappingURL=widget.controller.js.map