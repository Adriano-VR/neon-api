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
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let StorageService = class StorageService {
    constructor(storageRepository, queryParserService, prisma) {
        this.storageRepository = storageRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createStorageDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 StorageService - Iniciando criação de Storage');
            console.log('📋 StorageService - Dados recebidos:', createStorageDto);
            console.log('👤 StorageService - User ID:', currentUserId);
            let targetWorkspaceId = createStorageDto.workspaceId;
            console.log('🏢 StorageService - WorkspaceId recebido:', targetWorkspaceId);
            if (!targetWorkspaceId) {
                console.log('🔍 StorageService - Buscando workspace selecionado do usuário');
                const user = yield this.prisma.profile.findUnique({
                    where: { id: currentUserId },
                    select: { workspaceSelectedId: true },
                });
                console.log('👤 StorageService - Dados do usuário:', user);
                if (!(user === null || user === void 0 ? void 0 : user.workspaceSelectedId)) {
                    console.log('❌ StorageService - Usuário não tem workspace selecionado');
                    throw new common_1.NotFoundException('Usuário não tem workspace selecionado');
                }
                targetWorkspaceId = user.workspaceSelectedId;
                console.log('✅ StorageService - Usando workspace selecionado:', targetWorkspaceId);
            }
            console.log('🔍 StorageService - Validando se workspace existe:', targetWorkspaceId);
            const workspaceExists = yield this.prisma.workspace.findUnique({
                where: { id: targetWorkspaceId },
            });
            console.log('🏢 StorageService - Workspace encontrado:', workspaceExists);
            if (!workspaceExists) {
                console.log('❌ StorageService - Workspace não existe:', targetWorkspaceId);
                throw new common_1.NotFoundException('Workspace não encontrado');
            }
            console.log('🔍 StorageService - Validando se usuário é membro do workspace');
            const membership = yield this.prisma.workspaceMember.findFirst({
                where: {
                    workspaceId: targetWorkspaceId,
                    profileId: currentUserId,
                },
            });
            console.log('👥 StorageService - Membership encontrado:', membership);
            if (!membership) {
                console.log('❌ StorageService - Usuário não é membro do workspace');
                throw new common_1.NotFoundException('Usuário não pertence ao workspace');
            }
            const existingStorage = yield this.prisma.storage.findFirst({
                where: {
                    name: createStorageDto.name,
                    workspaceId: targetWorkspaceId,
                },
            });
            if (existingStorage) {
                console.log('❌ StorageService - Storage com nome já existe:', createStorageDto.name);
                throw new common_1.ConflictException('Já existe um Storage com este nome neste workspace');
            }
            console.log('✅ StorageService - Criando Storage no repositório');
            const storageData = {
                name: createStorageDto.name,
                description: createStorageDto.description,
                size: createStorageDto.size || 0,
                workspaceId: targetWorkspaceId,
            };
            console.log('📦 StorageService - Dados para criação:', storageData);
            try {
                let result;
                if (createStorageDto.agentId) {
                    console.log('🔗 StorageService - Conectando ao agente:', createStorageDto.agentId);
                    const agent = yield this.prisma.agent.findFirst({
                        where: {
                            id: createStorageDto.agentId,
                            workspaceId: targetWorkspaceId,
                        },
                    });
                    if (!agent) {
                        throw new common_1.NotFoundException('Agente não encontrado ou não pertence ao workspace');
                    }
                    result = yield this.prisma.storage.create({
                        data: Object.assign(Object.assign({}, storageData), { workspaceId: targetWorkspaceId, agents: {
                                connect: { id: createStorageDto.agentId },
                            } }),
                    });
                }
                else {
                    result = yield this.storageRepository.create(storageData);
                }
                console.log('✅ StorageService - Storage criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ StorageService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 StorageService - Buscando storages com query:', query);
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log('🔍 StorageService - Query parseada:', parsedQuery);
            const result = yield this.storageRepository.findWithQuery(parsedQuery);
            console.log('✅ StorageService - Storages encontrados:', Array.isArray(result) ? result.length : result.data.length);
            return result;
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const storage = yield this.storageRepository.findById(id);
            if (!storage) {
                throw new common_1.NotFoundException(`Storage com ID ${id} não encontrado`);
            }
            return storage;
        });
    }
    update(id, updateStorageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingStorage = yield this.findOne(id);
            if (updateStorageDto.name &&
                updateStorageDto.name !== existingStorage.name) {
                const duplicateStorage = yield this.prisma.storage.findFirst({
                    where: {
                        name: updateStorageDto.name,
                        workspaceId: existingStorage.workspaceId,
                    },
                });
                if (duplicateStorage) {
                    throw new common_1.ConflictException('Já existe um Storage com este nome neste workspace');
                }
            }
            return this.storageRepository.update(id, updateStorageDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.storageRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.storageRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.storageRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.storageRepository.exists(where);
        });
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], StorageService);
//# sourceMappingURL=storage.service.js.map