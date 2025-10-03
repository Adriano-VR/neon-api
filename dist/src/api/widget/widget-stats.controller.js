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
exports.WidgetStatsController = void 0;
const common_1 = require("@nestjs/common");
const widget_contact_service_1 = require("./widget-contact.service");
const prisma_service_1 = require("../../prisma/prisma.service");
let WidgetStatsController = class WidgetStatsController {
    constructor(prisma, widgetContactService) {
        this.prisma = prisma;
        this.widgetContactService = widgetContactService;
    }
    getWidgetStats(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📊 WidgetStatsController - Buscando estatísticas para agente:', agentId);
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        status: true,
                    },
                });
                if (!agent) {
                    throw new common_1.NotFoundException(`Agente com ID ${agentId} não encontrado`);
                }
                const stats = yield this.widgetContactService.getContactStats(agentId);
                const recentContacts = yield this.prisma.widgetContact.findMany({
                    where: { agentId },
                    orderBy: { lastVisit: 'desc' },
                    take: 10,
                    select: {
                        id: true,
                        userId: true,
                        ipAddress: true,
                        country: true,
                        city: true,
                        firstVisit: true,
                        lastVisit: true,
                        visitCount: true,
                        _count: {
                            select: {
                                messages: true,
                            },
                        },
                    },
                });
                const recentMessages = yield this.prisma.widgetMessage.findMany({
                    where: {
                        widgetContact: {
                            agentId,
                        },
                    },
                    orderBy: { timestamp: 'desc' },
                    take: 20,
                    select: {
                        id: true,
                        message: true,
                        role: true,
                        timestamp: true,
                        widgetContact: {
                            select: {
                                userId: true,
                                ipAddress: true,
                            },
                        },
                    },
                });
                const response = {
                    agent: {
                        id: agent.id,
                        name: agent.name,
                        slug: agent.slug,
                        status: agent.status,
                    },
                    stats,
                    recentContacts,
                    recentMessages,
                    timestamp: new Date().toISOString(),
                };
                console.log('✅ WidgetStatsController - Estatísticas retornadas:', {
                    totalContacts: stats.totalContacts,
                    activeContacts: stats.activeContacts,
                    totalMessages: stats.totalMessages,
                });
                return response;
            }
            catch (error) {
                console.error('❌ WidgetStatsController - Erro ao buscar estatísticas:', error);
                throw error;
            }
        });
    }
    getWidgetContacts(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('👥 WidgetStatsController - Buscando contatos para agente:', agentId);
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    select: {
                        id: true,
                        name: true,
                    },
                });
                if (!agent) {
                    throw new common_1.NotFoundException(`Agente com ID ${agentId} não encontrado`);
                }
                const contacts = yield this.prisma.widgetContact.findMany({
                    where: { agentId },
                    orderBy: { lastVisit: 'desc' },
                    include: {
                        messages: {
                            orderBy: { timestamp: 'desc' },
                            take: 5,
                        },
                    },
                });
                const response = {
                    agent: {
                        id: agent.id,
                        name: agent.name,
                    },
                    contacts,
                    total: contacts.length,
                    timestamp: new Date().toISOString(),
                };
                console.log('✅ WidgetStatsController - Contatos retornados:', contacts.length);
                return response;
            }
            catch (error) {
                console.error('❌ WidgetStatsController - Erro ao buscar contatos:', error);
                throw error;
            }
        });
    }
};
exports.WidgetStatsController = WidgetStatsController;
__decorate([
    (0, common_1.Get)(':agentId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Header)('Access-Control-Allow-Origin', '*'),
    (0, common_1.Header)('Access-Control-Allow-Methods', 'GET, OPTIONS'),
    (0, common_1.Header)('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
    __param(0, (0, common_1.Param)('agentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WidgetStatsController.prototype, "getWidgetStats", null);
__decorate([
    (0, common_1.Get)(':agentId/contacts'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Header)('Access-Control-Allow-Origin', '*'),
    (0, common_1.Header)('Access-Control-Allow-Methods', 'GET, OPTIONS'),
    (0, common_1.Header)('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
    __param(0, (0, common_1.Param)('agentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WidgetStatsController.prototype, "getWidgetContacts", null);
exports.WidgetStatsController = WidgetStatsController = __decorate([
    (0, common_1.Controller)('widget/stats'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        widget_contact_service_1.WidgetContactService])
], WidgetStatsController);
//# sourceMappingURL=widget-stats.controller.js.map