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
exports.DialogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let DialogService = class DialogService {
    constructor(dialogRepository, queryParserService, prisma) {
        this.dialogRepository = dialogRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createDialogDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 DialogService - Iniciando criação de dialog');
            console.log('📋 DialogService - Dados recebidos:', createDialogDto);
            if (createDialogDto.threadId) {
                const threadExists = yield this.prisma.thread.findUnique({
                    where: { id: createDialogDto.threadId },
                    select: { id: true },
                });
                if (!threadExists) {
                    console.log('❌ DialogService - Thread não encontrada:', createDialogDto.threadId);
                    throw new common_1.NotFoundException('Thread informada não existe');
                }
            }
            console.log('✅ DialogService - Criando dialog no repositório');
            const sanitizeForPrisma = (obj) => {
                if (obj === null || obj === undefined) {
                    return obj;
                }
                if (typeof obj === 'function') {
                    return undefined;
                }
                if (obj instanceof Date) {
                    return obj;
                }
                if (Array.isArray(obj)) {
                    return obj.map((item) => sanitizeForPrisma(item));
                }
                if (typeof obj === 'object') {
                    if (obj.hasOwnProperty('low') &&
                        obj.hasOwnProperty('high') &&
                        obj.hasOwnProperty('unsigned')) {
                        const timestamp = obj.low + obj.high * 0x100000000;
                        return timestamp;
                    }
                    const sanitized = {};
                    for (const [key, value] of Object.entries(obj)) {
                        const sanitizedValue = sanitizeForPrisma(value);
                        if (sanitizedValue !== undefined) {
                            sanitized[key] = sanitizedValue;
                        }
                    }
                    return sanitized;
                }
                return obj;
            };
            const sanitizedData = sanitizeForPrisma(createDialogDto);
            const dialogData = Object.assign(Object.assign({}, sanitizedData), { timestamp: createDialogDto.timestamp
                    ? new Date(createDialogDto.timestamp)
                    : new Date() });
            console.log('📦 DialogService - Dados sanitizados para criação:', dialogData);
            try {
                const result = yield this.prisma.dialog.create({
                    data: dialogData,
                });
                console.log('✅ DialogService - Dialog criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ DialogService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.dialogRepository.findWithQuery(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const dialog = yield this.dialogRepository.findById(id);
            if (!dialog) {
                throw new common_1.NotFoundException(`Dialog com ID ${id} não encontrado`);
            }
            return dialog;
        });
    }
    findByUuid(uuid) {
        return __awaiter(this, void 0, void 0, function* () {
            const dialog = yield this.dialogRepository.findOne({ where: { uuid } });
            if (!dialog) {
                throw new common_1.NotFoundException(`Dialog com UUID ${uuid} não encontrado`);
            }
            return dialog;
        });
    }
    update(id, updateDialogDto) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            if (updateDialogDto.threadId) {
                const threadExists = yield this.prisma.thread.findUnique({
                    where: { id: updateDialogDto.threadId },
                    select: { id: true },
                });
                if (!threadExists) {
                    throw new common_1.NotFoundException('Thread informada não existe');
                }
            }
            if (updateDialogDto.credentialId) {
                const credentialExists = yield this.prisma.credential.findUnique({
                    where: { id: updateDialogDto.credentialId },
                    select: { id: true },
                });
                if (!credentialExists) {
                    throw new common_1.NotFoundException('Credential informada não existe');
                }
            }
            const updateData = Object.assign(Object.assign({}, updateDialogDto), { timestamp: updateDialogDto.timestamp
                    ? new Date(updateDialogDto.timestamp)
                    : undefined });
            return this.dialogRepository.update(id, updateData);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.dialogRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.dialogRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log(query, 'ORIGINAL QUERY - COUNT - DIALOG');
            console.log(parsedQuery, 'PARSED QUERY - COUNT - DIALOG');
            return this.dialogRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dialogRepository.exists(where);
        });
    }
    findByThreadId(threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma.dialog.findMany({
                where: {
                    threadId,
                },
            });
        });
    }
};
exports.DialogService = DialogService;
exports.DialogService = DialogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], DialogService);
//# sourceMappingURL=dialog.service.js.map