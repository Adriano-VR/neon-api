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
exports.WidgetContactService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let WidgetContactService = class WidgetContactService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    createOrUpdateContact(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🎨 WidgetContactService - Criando/atualizando contato:', {
                agentId: data.agentId,
                userId: data.userId,
                ipAddress: data.ipAddress,
                userAgent: ((_a = data.userAgent) === null || _a === void 0 ? void 0 : _a.substring(0, 50)) + '...',
                referrer: data.referrer,
                metadata: data.metadata,
            });
            try {
                const result = yield this.prisma.$transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                    var _a;
                    console.log('🔍 WidgetContactService - Buscando contato existente:', {
                        agentId: data.agentId,
                        userId: data.userId,
                        fingerprint: (_a = data.metadata) === null || _a === void 0 ? void 0 : _a.visitorFingerprint,
                    });
                    let existingContact = null;
                    existingContact = yield tx.widgetContact.findUnique({
                        where: {
                            agentId_userId: {
                                agentId: data.agentId,
                                userId: data.userId,
                            },
                        },
                    });
                    if (!existingContact &&
                        data.ipAddress &&
                        data.ipAddress !== '127.0.0.1') {
                        console.log('🔍 WidgetContactService - Contato não encontrado por userId, buscando por IP:', data.ipAddress);
                        existingContact = yield tx.widgetContact.findFirst({
                            where: {
                                agentId: data.agentId,
                                ipAddress: data.ipAddress,
                            },
                        });
                    }
                    console.log('🔍 WidgetContactService - Resultado da busca:', {
                        found: !!existingContact,
                        contactId: existingContact === null || existingContact === void 0 ? void 0 : existingContact.id,
                        agentId: existingContact === null || existingContact === void 0 ? void 0 : existingContact.agentId,
                        userId: existingContact === null || existingContact === void 0 ? void 0 : existingContact.userId,
                        ipAddress: existingContact === null || existingContact === void 0 ? void 0 : existingContact.ipAddress,
                        visitCount: existingContact === null || existingContact === void 0 ? void 0 : existingContact.visitCount,
                    });
                    if (existingContact) {
                        const updatedContact = yield tx.widgetContact.update({
                            where: {
                                id: existingContact.id,
                            },
                            data: {
                                lastVisit: new Date(),
                                visitCount: existingContact.visitCount + 1,
                                ipAddress: data.ipAddress || existingContact.ipAddress,
                                userAgent: data.userAgent || existingContact.userAgent,
                                country: data.country || existingContact.country,
                                city: data.city || existingContact.city,
                                region: data.region || existingContact.region,
                                timezone: data.timezone || existingContact.timezone,
                                language: data.language || existingContact.language,
                                referrer: data.referrer || existingContact.referrer,
                                metadata: Object.assign(Object.assign({}, (typeof existingContact.metadata === 'object' &&
                                    existingContact.metadata !== null
                                    ? existingContact.metadata
                                    : {})), (data.metadata || {})),
                            },
                        });
                        console.log('✅ WidgetContactService - Contato atualizado:', {
                            id: updatedContact.id,
                            agentId: updatedContact.agentId,
                            userId: updatedContact.userId,
                            ipAddress: updatedContact.ipAddress,
                            visitCount: updatedContact.visitCount,
                            lastVisit: updatedContact.lastVisit,
                        });
                        return updatedContact;
                    }
                    else {
                        console.log('🆕 WidgetContactService - Criando novo contato:', {
                            agentId: data.agentId,
                            userId: data.userId,
                            ipAddress: data.ipAddress,
                        });
                        const newContact = yield tx.widgetContact.create({
                            data: {
                                agentId: data.agentId,
                                userId: data.userId,
                                ipAddress: data.ipAddress,
                                userAgent: data.userAgent,
                                country: data.country,
                                city: data.city,
                                region: data.region,
                                timezone: data.timezone,
                                language: data.language,
                                referrer: data.referrer,
                                metadata: data.metadata || {},
                            },
                        });
                        console.log('✅ WidgetContactService - Novo contato criado:', {
                            id: newContact.id,
                            agentId: newContact.agentId,
                            userId: newContact.userId,
                            ipAddress: newContact.ipAddress,
                        });
                        return newContact;
                    }
                }));
                console.log('🎯 WidgetContactService - Transação concluída:', {
                    id: result.id,
                    agentId: result.agentId,
                    userId: result.userId,
                });
                return result;
            }
            catch (error) {
                console.error('❌ WidgetContactService - Erro ao criar/atualizar contato:', error);
                throw error;
            }
        });
    }
    findContact(agentId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.prisma.widgetContact.findUnique({
                    where: {
                        agentId_userId: {
                            agentId,
                            userId,
                        },
                    },
                    include: {
                        messages: {
                            orderBy: {
                                timestamp: 'desc',
                            },
                            take: 10,
                        },
                    },
                });
            }
            catch (error) {
                console.error('❌ WidgetContactService - Erro ao buscar contato:', error);
                throw error;
            }
        });
    }
    createMessage(data) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('💬 WidgetContactService - Criando mensagem:', {
                widgetContactId: data.widgetContactId,
                role: data.role,
                messageLength: data.message.length,
            });
            try {
                const message = yield this.prisma.widgetMessage.create({
                    data: {
                        widgetContactId: data.widgetContactId,
                        message: data.message,
                        role: data.role,
                        metadata: data.metadata || {},
                    },
                });
                console.log('✅ WidgetContactService - Mensagem criada:', message.id);
                return message;
            }
            catch (error) {
                console.error('❌ WidgetContactService - Erro ao criar mensagem:', error);
                throw error;
            }
        });
    }
    getContactMessages(widgetContactId_1) {
        return __awaiter(this, arguments, void 0, function* (widgetContactId, limit = 50) {
            try {
                return yield this.prisma.widgetMessage.findMany({
                    where: {
                        widgetContactId,
                    },
                    orderBy: {
                        timestamp: 'asc',
                    },
                    take: limit,
                });
            }
            catch (error) {
                console.error('❌ WidgetContactService - Erro ao buscar mensagens:', error);
                throw error;
            }
        });
    }
    getContactStats(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const [totalContacts, activeContacts, totalMessages] = yield Promise.all([
                    this.prisma.widgetContact.count({
                        where: { agentId },
                    }),
                    this.prisma.widgetContact.count({
                        where: {
                            agentId,
                            isActive: true,
                        },
                    }),
                    this.prisma.widgetMessage.count({
                        where: {
                            widgetContact: {
                                agentId,
                            },
                        },
                    }),
                ]);
                return {
                    totalContacts,
                    activeContacts,
                    totalMessages,
                };
            }
            catch (error) {
                console.error('❌ WidgetContactService - Erro ao buscar estatísticas:', error);
                throw error;
            }
        });
    }
    getLocationFromIP(ipAddress) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🌍 WidgetContactService - IP recebido:', ipAddress);
                return {};
            }
            catch (error) {
                console.error('❌ WidgetContactService - Erro ao obter localização:', error);
                return {};
            }
        });
    }
};
exports.WidgetContactService = WidgetContactService;
exports.WidgetContactService = WidgetContactService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WidgetContactService);
//# sourceMappingURL=widget-contact.service.js.map