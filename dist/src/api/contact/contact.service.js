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
exports.ContactService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ContactService = class ContactService {
    constructor(contactRepository, queryParserService, prisma) {
        this.contactRepository = contactRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createContactDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ContactService - Iniciando criação do contato:', createContactDto.name);
            try {
                const { workspaceId, name, email, phone, photoUrl } = createContactDto;
                const mappedDto = Object.assign(Object.assign(Object.assign({ name,
                    workspaceId }, (email && { email })), (phone && { phone })), (photoUrl && { photoUrl }));
                console.log('🔧 ContactService - Dados mapeados para Prisma:', mappedDto);
                const contact = yield this.contactRepository.create(mappedDto);
                console.log('✅ ContactService - Contato criado com sucesso:', contact.id);
                return contact;
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao criar contato:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📋 ContactService - Buscando contatos com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                const result = yield this.contactRepository.findWithQuery(parsedQuery);
                console.log('✅ ContactService - Contatos encontrados:', Array.isArray(result) ? result.length : result.data.length);
                return result;
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao buscar contatos:', error);
                throw error;
            }
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ContactService - Buscando contato por ID:', id);
            try {
                const contact = yield this.contactRepository.findById(id);
                if (!contact) {
                    console.log('❌ ContactService - Contato não encontrado:', id);
                    throw new common_1.NotFoundException(`Contato com ID ${id} não encontrado`);
                }
                console.log('✅ ContactService - Contato encontrado:', contact.id);
                return contact;
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao buscar contato:', error);
                throw error;
            }
        });
    }
    findByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ContactService - Buscando contato por email:', email);
            try {
                const contact = yield this.contactRepository.findOne({ email });
                if (!contact) {
                    console.log('❌ ContactService - Contato não encontrado por email:', email);
                    throw new common_1.NotFoundException(`Contato com email ${email} não encontrado`);
                }
                console.log('✅ ContactService - Contato encontrado por email:', contact.id);
                return contact;
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao buscar contato por email:', error);
                throw error;
            }
        });
    }
    update(id, updateContactDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✏️ ContactService - Atualizando contato:', id);
            try {
                yield this.findOne(id);
                const contact = yield this.contactRepository.update(id, updateContactDto);
                console.log('✅ ContactService - Contato atualizado com sucesso:', contact.id);
                return contact;
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao atualizar contato:', error);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ ContactService - Removendo contato:', id);
            try {
                yield this.findOne(id);
                const result = yield this.contactRepository.hardDelete(id);
                console.log('✅ ContactService - Contato removido com sucesso:', id);
                return result;
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao remover contato:', error);
                throw error;
            }
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('💀 ContactService - Removendo contato permanentemente:', id);
            try {
                yield this.findOne(id);
                const result = yield this.contactRepository.delete(id);
                console.log('✅ ContactService - Contato removido permanentemente:', id);
                return result;
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao remover contato permanentemente:', error);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log(query, 'ORIGINAL QUERY - COUNT - CONTACT');
            console.log(parsedQuery, 'PARSED QUERY - COUNT - CONTACT');
            return this.contactRepository.count(parsedQuery);
        });
    }
    findDetails(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ContactService - Buscando detalhes do contato:', id);
            try {
                const contact = yield this.findOne(id);
                const channels = yield this.prisma.channel.findMany({
                    where: {
                        contactId: id,
                        deletedAt: null,
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                });
                const threadMembers = yield this.prisma.threadMember.findMany({
                    where: {
                        entity: 'CONTACT',
                        entityId: id,
                    },
                    include: {
                        thread: {
                            include: {
                                dialogs: {
                                    orderBy: {
                                        createdAt: 'desc',
                                    },
                                },
                                members: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                });
                const threads = threadMembers.map((member) => member.thread);
                const dialogs = threads.flatMap((thread) => thread.dialogs || []);
                console.log('✅ ContactService - Detalhes carregados:', {
                    contactId: id,
                    channelsCount: channels.length,
                    threadsCount: threads.length,
                    dialogsCount: dialogs.length,
                });
                return {
                    contact,
                    channels,
                    threads,
                    dialogs,
                };
            }
            catch (error) {
                console.error('❌ ContactService - Erro ao buscar detalhes do contato:', error);
                throw error;
            }
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.contactRepository.exists(where);
        });
    }
    findByPhone(phone, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.contactRepository.findOne({ phone, workspaceId });
        });
    }
};
exports.ContactService = ContactService;
exports.ContactService = ContactService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], ContactService);
//# sourceMappingURL=contact.service.js.map