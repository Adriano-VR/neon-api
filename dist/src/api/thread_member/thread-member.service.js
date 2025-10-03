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
exports.ThreadMemberService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ThreadMemberService = class ThreadMemberService {
    constructor(threadMemberRepository, queryParserService, prisma) {
        this.threadMemberRepository = threadMemberRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createThreadMemberDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ThreadMemberService - Iniciando criação de thread member');
            console.log('📋 ThreadMemberService - Dados recebidos:', createThreadMemberDto);
            console.log('👤 ThreadMemberService - User ID:', currentUserId);
            const threadExists = yield this.prisma.thread.findUnique({
                where: { id: createThreadMemberDto.threadId },
                select: { id: true },
            });
            if (!threadExists) {
                console.log('❌ ThreadMemberService - Thread não existe:', createThreadMemberDto.threadId);
                throw new common_1.NotFoundException('Thread informado não existe');
            }
            const existingMember = yield this.prisma.threadMember.findUnique({
                where: {
                    threadId_entity_entityId: {
                        threadId: createThreadMemberDto.threadId,
                        entity: createThreadMemberDto.entity,
                        entityId: createThreadMemberDto.entityId,
                    },
                },
            });
            if (existingMember) {
                console.log('❌ ThreadMemberService - Member já existe para esta thread');
                throw new common_1.ConflictException('Já existe um membro com esta entidade nesta thread');
            }
            yield this.validateEntityExists(createThreadMemberDto.entity, createThreadMemberDto.entityId);
            console.log('✅ ThreadMemberService - Criando thread member no repositório');
            const threadMemberData = Object.assign(Object.assign({}, createThreadMemberDto), { createdById: createThreadMemberDto.createdById || currentUserId });
            console.log('📦 ThreadMemberService - Dados para criação:', threadMemberData);
            try {
                const result = yield this.threadMemberRepository.create(threadMemberData);
                console.log('✅ ThreadMemberService - Thread member criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ ThreadMemberService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.threadMemberRepository.findWithQuery(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const threadMember = yield this.threadMemberRepository.findById(id);
            if (!threadMember) {
                throw new common_1.NotFoundException(`Thread member com ID ${id} não encontrado`);
            }
            return threadMember;
        });
    }
    findByThread(threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            const threadMembers = yield this.prisma.threadMember.findMany({
                where: { threadId },
                include: {
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    thread: {
                        select: {
                            id: true,
                        },
                    },
                },
            });
            return threadMembers;
        });
    }
    findByEntity(entity, entityId) {
        return __awaiter(this, void 0, void 0, function* () {
            const threadMembers = yield this.prisma.threadMember.findMany({
                where: {
                    entity: entity,
                    entityId,
                },
                include: {
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    thread: {
                        select: {
                            id: true,
                        },
                    },
                },
            });
            return threadMembers;
        });
    }
    update(id, updateThreadMemberDto) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            if (updateThreadMemberDto.entity || updateThreadMemberDto.entityId) {
                const currentMember = yield this.prisma.threadMember.findUnique({
                    where: { id },
                    select: { threadId: true, entity: true, entityId: true },
                });
                if (!currentMember) {
                    throw new common_1.NotFoundException(`Thread member com ID ${id} não encontrado`);
                }
                const newEntity = updateThreadMemberDto.entity || currentMember.entity;
                const newEntityId = updateThreadMemberDto.entityId || currentMember.entityId;
                const existingMember = yield this.prisma.threadMember.findUnique({
                    where: {
                        threadId_entity_entityId: {
                            threadId: currentMember.threadId,
                            entity: newEntity,
                            entityId: newEntityId,
                        },
                    },
                });
                if (existingMember && existingMember.id !== id) {
                    throw new common_1.ConflictException('Já existe um membro com esta entidade nesta thread');
                }
                if (updateThreadMemberDto.entity || updateThreadMemberDto.entityId) {
                    yield this.validateEntityExists(newEntity, newEntityId);
                }
            }
            return this.threadMemberRepository.update(id, updateThreadMemberDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.threadMemberRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.threadMemberRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log(query, 'ORIGINAL QUERY - COUNT - THREAD_MEMBER');
            console.log(parsedQuery, 'PARSED QUERY - COUNT - THREAD_MEMBER');
            return this.threadMemberRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.threadMemberRepository.exists(where);
        });
    }
    validateEntityExists(entity, entityId) {
        return __awaiter(this, void 0, void 0, function* () {
            let entityExists = false;
            switch (entity) {
                case 'USER':
                    entityExists = !!(yield this.prisma.profile.findUnique({
                        where: { id: entityId },
                        select: { id: true },
                    }));
                    break;
                case 'CONTACT':
                    entityExists = !!(yield this.prisma.contact.findUnique({
                        where: { id: entityId },
                        select: { id: true },
                    }));
                    break;
                case 'AGENT':
                    entityExists = !!(yield this.prisma.agent.findUnique({
                        where: { id: entityId },
                        select: { id: true },
                    }));
                    break;
                case 'credential':
                    entityExists = !!(yield this.prisma.credential.findUnique({
                        where: { id: entityId },
                        select: { id: true },
                    }));
                    break;
                default:
                    throw new common_1.NotFoundException(`Tipo de entidade '${entity}' não é válido`);
            }
            if (!entityExists) {
                throw new common_1.NotFoundException(`Entidade ${entity} com ID ${entityId} não encontrada`);
            }
        });
    }
};
exports.ThreadMemberService = ThreadMemberService;
exports.ThreadMemberService = ThreadMemberService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], ThreadMemberService);
//# sourceMappingURL=thread-member.service.js.map