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
exports.FileService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let FileService = class FileService {
    constructor(fileRepository, queryParserService, prisma) {
        this.fileRepository = fileRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createFileDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🚀 FileService - Iniciando criação de File');
            console.log('📋 FileService - Dados recebidos:', createFileDto);
            console.log('👤 FileService - User ID:', currentUserId);
            const storage = yield this.prisma.storage.findUnique({
                where: { id: createFileDto.storageId },
                include: {
                    workspace: {
                        include: {
                            members: {
                                where: { profileId: currentUserId },
                                select: { id: true },
                            },
                        },
                    },
                },
            });
            if (!storage) {
                console.log('❌ FileService - Storage não encontrado:', createFileDto.storageId);
                throw new common_1.NotFoundException('Storage não encontrado');
            }
            if (storage.workspace.members.length === 0) {
                console.log('❌ FileService - Usuário não é membro do workspace');
                throw new common_1.NotFoundException('Usuário não pertence ao workspace do Storage');
            }
            let finalName = createFileDto.name;
            let counter = 1;
            while (true) {
                const existingFile = yield this.prisma.file.findFirst({
                    where: {
                        name: finalName,
                        storageId: createFileDto.storageId,
                    },
                });
                if (!existingFile) {
                    break;
                }
                const nameWithoutExtension = createFileDto.name.replace(/\.[^/.]+$/, '');
                const extension = ((_a = createFileDto.name.match(/\.[^/.]+$/)) === null || _a === void 0 ? void 0 : _a[0]) || '';
                finalName = `${nameWithoutExtension} (${counter})${extension}`;
                counter++;
                console.log('🔄 FileService - Gerando nome único:', finalName);
            }
            if (finalName !== createFileDto.name) {
                console.log('✅ FileService - Nome único gerado:', finalName);
                createFileDto.name = finalName;
            }
            console.log('✅ FileService - Criando File no repositório');
            const fileData = Object.assign({}, createFileDto);
            console.log('📦 FileService - Dados para criação:', fileData);
            try {
                const result = yield this.fileRepository.create(fileData);
                console.log('✅ FileService - File criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ FileService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.fileRepository.findWithQuery(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const file = yield this.fileRepository.findById(id);
            if (!file) {
                throw new common_1.NotFoundException(`File com ID ${id} não encontrado`);
            }
            return file;
        });
    }
    findByStoreId(storeId, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 FileService - Buscando arquivos por Storage:', storeId);
            const storage = yield this.prisma.storage.findUnique({
                where: { id: storeId },
                include: {
                    workspace: {
                        include: {
                            members: {
                                where: { profileId: currentUserId },
                                select: { id: true },
                            },
                        },
                    },
                },
            });
            if (!storage) {
                console.log('❌ FileService - Storage não encontrado:', storeId);
                throw new common_1.NotFoundException('Storage não encontrado');
            }
            if (storage.workspace.members.length === 0) {
                console.log('❌ FileService - Usuário não é membro do workspace');
                throw new common_1.NotFoundException('Usuário não pertence ao workspace do Storage');
            }
            const files = yield this.prisma.file.findMany({
                where: { storageId: storeId },
                include: {
                    chunks: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
            console.log(`✅ FileService - ${files.length} arquivos encontrados`);
            return files;
        });
    }
    update(id, updateFileDto) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingFile = yield this.findOne(id);
            if (updateFileDto.name && updateFileDto.name !== existingFile.name) {
                const duplicateFile = yield this.prisma.file.findFirst({
                    where: {
                        name: updateFileDto.name,
                        storageId: existingFile.storageId,
                        NOT: { id },
                    },
                });
                if (duplicateFile) {
                    throw new common_1.ConflictException('Já existe um arquivo com este nome neste Storage');
                }
            }
            return this.fileRepository.update(id, updateFileDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.fileRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.fileRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.fileRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.fileRepository.exists(where);
        });
    }
};
exports.FileService = FileService;
exports.FileService = FileService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], FileService);
//# sourceMappingURL=file.service.js.map