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
exports.VectorFileService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let VectorFileService = class VectorFileService {
    constructor(vectorFileRepository, queryParserService, prisma) {
        this.vectorFileRepository = vectorFileRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createVectorFileDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🚀 VectorFileService - Iniciando criação de VectorFile');
            console.log('📋 VectorFileService - Dados recebidos:', createVectorFileDto);
            console.log('👤 VectorFileService - User ID:', currentUserId);
            const vectorStorage = yield this.prisma.storage.findUnique({
                where: { id: createVectorFileDto.storageId },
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
            if (!vectorStorage) {
                console.log('❌ VectorFileService - VectorStorage não encontrado:', createVectorFileDto.storageId);
                throw new common_1.NotFoundException('VectorStorage não encontrado');
            }
            if (vectorStorage.workspace.members.length === 0) {
                console.log('❌ VectorFileService - Usuário não é membro do workspace');
                throw new common_1.NotFoundException('Usuário não pertence ao workspace do Storage');
            }
            let finalName = createVectorFileDto.name;
            let counter = 1;
            while (true) {
                const existingVectorFile = yield this.prisma.vectorFile.findFirst({
                    where: {
                        name: finalName,
                        storageId: createVectorFileDto.storageId,
                    },
                });
                if (!existingVectorFile) {
                    break;
                }
                const nameWithoutExtension = createVectorFileDto.name.replace(/\.[^/.]+$/, '');
                const extension = ((_a = createVectorFileDto.name.match(/\.[^/.]+$/)) === null || _a === void 0 ? void 0 : _a[0]) || '';
                finalName = `${nameWithoutExtension} (${counter})${extension}`;
                counter++;
                console.log('🔄 VectorFileService - Gerando nome único:', finalName);
            }
            if (finalName !== createVectorFileDto.name) {
                console.log('✅ VectorFileService - Nome único gerado:', finalName);
            }
            console.log('✅ VectorFileService - Criando VectorFile no repositório');
            const content = '';
            const calculatedSize = Buffer.from(content, 'utf8').length;
            const vectorFileData = {
                name: createVectorFileDto.name,
                url: createVectorFileDto.url,
                usage: createVectorFileDto.usage,
                size: calculatedSize,
                embedding: new Array(1024).fill(0),
                storage: {
                    connect: { id: createVectorFileDto.storageId },
                },
                meta_data: {},
                content: content,
            };
            console.log('📦 VectorFileService - Dados para criação:', vectorFileData);
            try {
                const result = yield this.vectorFileRepository.createVectorFile(vectorFileData);
                console.log('✅ VectorFileService - VectorFile criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ VectorFileService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.vectorFileRepository.findWithQuery(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const vectorFile = yield this.vectorFileRepository.findById(id);
            if (!vectorFile) {
                throw new common_1.NotFoundException(`VectorFile com ID ${id} não encontrado`);
            }
            return vectorFile;
        });
    }
    findByStoreId(storeId, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 VectorFileService - Buscando arquivos por Storage:', storeId);
            const vectorStorage = yield this.prisma.storage.findUnique({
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
            if (!vectorStorage) {
                throw new common_1.NotFoundException('VectorStorage não encontrado');
            }
            if (vectorStorage.workspace.members.length === 0) {
                throw new common_1.NotFoundException('Usuário não pertence ao workspace do VectorStorage');
            }
            return yield this.prisma.vectorFile.findMany({
                where: { storageId: storeId },
                orderBy: { createdAt: 'desc' },
            });
        });
    }
    update(id, updateVectorFileDto) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingVectorFile = yield this.findOne(id);
            if (updateVectorFileDto.name &&
                updateVectorFileDto.name !== existingVectorFile.name) {
                const duplicateVectorFile = yield this.prisma.vectorFile.findFirst({
                    where: {
                        name: updateVectorFileDto.name,
                        storageId: existingVectorFile.storageId,
                        NOT: { id: id },
                    },
                });
                if (duplicateVectorFile) {
                    throw new common_1.ConflictException('Já existe um arquivo com este nome neste VectorStorage');
                }
            }
            if (updateVectorFileDto.storageId &&
                updateVectorFileDto.storageId !== existingVectorFile.storageId) {
                const newVectorStorage = yield this.prisma.storage.findUnique({
                    where: { id: updateVectorFileDto.storageId },
                });
                if (!newVectorStorage) {
                    throw new common_1.NotFoundException('Novo VectorStorage não encontrado');
                }
            }
            return this.vectorFileRepository.update(id, updateVectorFileDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.vectorFileRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.vectorFileRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log(query, 'ORIGINAL QUERY - COUNT - VECTOR_FILE');
            console.log(parsedQuery, 'PARSED QUERY - COUNT - VECTOR_FILE');
            return this.vectorFileRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.vectorFileRepository.exists(where);
        });
    }
};
exports.VectorFileService = VectorFileService;
exports.VectorFileService = VectorFileService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], VectorFileService);
//# sourceMappingURL=vector-file.service.js.map