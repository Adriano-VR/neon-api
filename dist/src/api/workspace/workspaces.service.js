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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspacesService = void 0;
const common_1 = require("@nestjs/common");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let WorkspacesService = class WorkspacesService {
    constructor(workspaceRepository, queryParserService) {
        this.workspaceRepository = workspaceRepository;
        this.queryParserService = queryParserService;
    }
    create(createWorkspaceDto, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 WorkspacesService.create - Iniciando criação de workspace');
            console.log('📋 Dados recebidos:', JSON.stringify(createWorkspaceDto, null, 2));
            try {
                console.log('🔧 Gerando slug para o nome:', createWorkspaceDto.name);
                const slug = this.workspaceRepository.makeSlug(createWorkspaceDto.name);
                console.log('✅ Slug gerado:', slug);
                console.log('🔍 Verificando se já existe workspace com slug:', slug);
                const existing = yield this.workspaceRepository.findBySlug(slug);
                if (existing) {
                    console.log('❌ Workspace já existe com slug:', slug);
                    throw new common_1.ConflictException('Já existe um workspace com este nome');
                }
                console.log('✅ Slug disponível, continuando...');
                const { owner_id } = createWorkspaceDto, workspaceDataWithoutOwner = __rest(createWorkspaceDto, ["owner_id"]);
                const workspaceData = Object.assign(Object.assign({}, workspaceDataWithoutOwner), { slug, createdById: profileId || owner_id });
                const memberProfileId = profileId || owner_id;
                if (memberProfileId) {
                    console.log('👥 Preparando para criar relação de membro...');
                    console.log('📋 Dados do membro:', {
                        profileId: memberProfileId,
                        role: 'ADMIN',
                        status: 'ACTIVE',
                    });
                }
                console.log('📦 Dados preparados para criação:', JSON.stringify(workspaceData, null, 2));
                console.log('🏗️ Criando workspace no banco de dados...');
                const workspace = yield this.workspaceRepository.create(workspaceData);
                console.log('✅ Workspace criado com sucesso:', JSON.stringify(workspace, null, 2));
                if (memberProfileId) {
                    console.log('👥 Criando relação de membro separadamente...');
                    console.log('📋 Criando WorkspaceMember com dados:', {
                        profileId: memberProfileId,
                        workspaceId: workspace.id,
                        role: 'ADMIN',
                        status: 'ACTIVE',
                    });
                    yield this.workspaceRepository.prisma.workspaceMember.create({
                        data: {
                            profileId: memberProfileId,
                            workspaceId: workspace.id,
                            role: 'ADMIN',
                            status: 'ACTIVE',
                        },
                    });
                    console.log('✅ Relação de membro criada com sucesso');
                }
                console.log('🎉 Workspace criado completamente com sucesso!');
                return workspace;
            }
            catch (error) {
                console.error('❌ Erro na criação do workspace:', error);
                console.error('📋 Stack trace:', error.stack);
                console.error('📋 Dados que causaram o erro:', JSON.stringify(createWorkspaceDto, null, 2));
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.workspaceRepository.findWithQuery(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = yield this.workspaceRepository.findById(id);
            if (!entity) {
                throw new common_1.NotFoundException(`Workspace com ID ${id} não encontrado`);
            }
            return entity;
        });
    }
    findBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = yield this.workspaceRepository.findBySlug(slug);
            if (!entity) {
                throw new common_1.NotFoundException(`Workspace com slug ${slug} não encontrado`);
            }
            return entity;
        });
    }
    update(id, updateDto, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 WorkspacesService.update - Iniciando atualização de workspace');
            console.log('📋 Dados recebidos:', JSON.stringify(updateDto, null, 2));
            try {
                console.log('🔍 Verificando se workspace existe:', id);
                const existingWorkspace = yield this.findOne(id);
                console.log('✅ Workspace encontrado:', existingWorkspace.id);
                if (profileId) {
                    console.log('🔐 Verificando permissões do usuário:', profileId);
                    const isMember = yield this.workspaceRepository.exists({
                        id: id,
                        members: {
                            some: {
                                profileId: profileId,
                                role: {
                                    in: ['ADMIN', 'EDITOR'],
                                },
                            },
                        },
                    });
                    if (!isMember) {
                        console.log('❌ Usuário não tem permissão para atualizar workspace');
                        throw new common_1.ConflictException('Você não tem permissão para atualizar este workspace');
                    }
                    console.log('✅ Usuário tem permissão para atualizar');
                }
                const updateData = Object.assign({}, updateDto);
                if (updateDto.name && updateDto.name !== existingWorkspace.name) {
                    console.log('🔧 Gerando novo slug para o nome:', updateDto.name);
                    const newSlug = this.workspaceRepository.makeSlug(updateDto.name);
                    console.log('✅ Novo slug gerado:', newSlug);
                    console.log('🔍 Verificando se já existe workspace com slug:', newSlug);
                    const existing = yield this.workspaceRepository.findBySlug(newSlug);
                    if (existing && existing.id !== id) {
                        console.log('❌ Workspace já existe com slug:', newSlug);
                        throw new common_1.ConflictException('Já existe um workspace com este nome');
                    }
                    console.log('✅ Slug disponível, continuando...');
                    updateData.slug = newSlug;
                }
                console.log('📦 Dados preparados para atualização:', JSON.stringify(updateData, null, 2));
                console.log('🏗️ Atualizando workspace no banco de dados...');
                const updatedWorkspace = yield this.workspaceRepository.update(id, updateData);
                console.log('✅ Workspace atualizado com sucesso:', JSON.stringify(updatedWorkspace, null, 2));
                console.log('🎉 Workspace atualizado completamente com sucesso!');
                return updatedWorkspace;
            }
            catch (error) {
                console.error('❌ Erro na atualização do workspace:', error);
                console.error('📋 Stack trace:', error.stack);
                console.error('📋 Dados que causaram o erro:', JSON.stringify(updateDto, null, 2));
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.workspaceRepository.delete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.workspaceRepository.hardDelete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.workspaceRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.workspaceRepository.exists(where);
        });
    }
    setDefault(id, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('⭐ WorkspacesService.setDefault - Iniciando definição de workspace como padrão');
            console.log('📋 ID do workspace:', id);
            console.log('👤 ID do usuário:', profileId);
            try {
                const workspace = yield this.findOne(id);
                console.log('✅ Workspace encontrado:', workspace.name);
                const isMember = yield this.workspaceRepository.prisma.workspaceMember.findFirst({
                    where: {
                        workspaceId: id,
                        profileId: profileId,
                        status: 'ACTIVE',
                    },
                });
                const isCreator = workspace.createdById === profileId;
                if (!isMember && !isCreator) {
                    console.log('❌ Usuário não é membro nem criador do workspace');
                    console.log('👤 ID do usuário:', profileId);
                    console.log('👑 ID do criador:', workspace.createdById);
                    throw new common_1.ForbiddenException('Você não tem permissão para modificar este workspace');
                }
                console.log('✅ Usuário tem permissão (membro ou criador), continuando...');
                console.log('🔄 Removendo status de padrão de todos os workspaces do usuário...');
                yield this.workspaceRepository.prisma.workspace.updateMany({
                    where: {
                        members: {
                            some: {
                                profileId: profileId,
                                status: 'ACTIVE',
                            },
                        },
                    },
                    data: {
                        is_default: false,
                    },
                });
                console.log('⭐ Definindo workspace como padrão...');
                const updatedWorkspace = yield this.workspaceRepository.prisma.workspace.update({
                    where: { id },
                    data: { is_default: true },
                    include: {
                        members: true,
                        _count: {
                            select: {
                                flows: true,
                                agents: true,
                                projects: true,
                                credentials: true,
                                contacts: true,
                                posts: true,
                                api_keys: true,
                                squads: true,
                                tags: true,
                            },
                        },
                    },
                });
                console.log('✅ Workspace definido como padrão com sucesso:', updatedWorkspace.name);
                return updatedWorkspace;
            }
            catch (error) {
                console.error('❌ Erro ao definir workspace como padrão:', error);
                throw error;
            }
        });
    }
};
exports.WorkspacesService = WorkspacesService;
exports.WorkspacesService = WorkspacesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService])
], WorkspacesService);
//# sourceMappingURL=workspaces.service.js.map