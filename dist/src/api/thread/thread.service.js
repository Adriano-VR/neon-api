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
exports.ThreadService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ThreadService = class ThreadService {
    constructor(threadRepository, queryParserService, prisma) {
        this.threadRepository = threadRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    create(createThreadDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ThreadService - Iniciando criação de thread');
            console.log('📋 ThreadService - Dados recebidos:', createThreadDto);
            if (createThreadDto.projectStageId) {
                const projectStageExists = yield this.prisma.projectStage.findUnique({
                    where: { id: createThreadDto.projectStageId },
                    select: { id: true },
                });
                if (!projectStageExists) {
                    throw new common_1.NotFoundException('Project Stage informada não existe');
                }
            }
            console.log('✅ ThreadService - Criando thread no repositório');
            const threadData = Object.assign({}, createThreadDto);
            console.log('📦 ThreadService - Dados para criação:', threadData);
            try {
                const result = yield this.threadRepository.create(threadData);
                console.log('✅ ThreadService - Thread criada com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ ThreadService - Erro no repositório:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.threadRepository.findWithQuery(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const thread = yield this.threadRepository.findById(id);
            if (!thread) {
                throw new common_1.NotFoundException(`Thread com ID ${id} não encontrada`);
            }
            return thread;
        });
    }
    update(id, updateThreadDto) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            if (updateThreadDto.projectStageId) {
                const projectStageExists = yield this.prisma.projectStage.findUnique({
                    where: { id: updateThreadDto.projectStageId },
                    select: { id: true },
                });
                if (!projectStageExists) {
                    throw new common_1.NotFoundException('Project Stage informada não existe');
                }
            }
            return this.threadRepository.update(id, updateThreadDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.threadRepository.hardDelete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            return this.threadRepository.delete(id);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log(query, 'ORIGINAL QUERY - COUNT - THREAD');
            console.log(parsedQuery, 'PARSED QUERY - COUNT - THREAD');
            return this.threadRepository.count(parsedQuery);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.threadRepository.exists(where);
        });
    }
};
exports.ThreadService = ThreadService;
exports.ThreadService = ThreadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], ThreadService);
//# sourceMappingURL=thread.service.js.map