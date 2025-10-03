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
exports.PromptService = void 0;
const common_1 = require("@nestjs/common");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let PromptService = class PromptService {
    constructor(promptRepository, queryParserService) {
        this.promptRepository = promptRepository;
        this.queryParserService = queryParserService;
    }
    create(createPromptDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 PromptService - Iniciando criação do prompt:', createPromptDto.name);
            try {
                const slug = this.promptRepository.makeSlug(createPromptDto.name);
                const existingPrompt = yield this.promptRepository.findBySlug(slug);
                if (existingPrompt) {
                    throw new common_1.ConflictException('Já existe um prompt com este nome');
                }
                console.log('✨ PromptService - Slug único gerado:', slug);
                const prompt = yield this.promptRepository.create(Object.assign(Object.assign({}, createPromptDto), { slug }));
                console.log('✅ PromptService - Prompt criado com sucesso:', prompt.id);
                return prompt;
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao criar prompt:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📋 PromptService - Buscando prompts com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                const result = yield this.promptRepository.findWithQuery(parsedQuery);
                console.log('✅ PromptService - Prompts encontrados:', Array.isArray(result) ? result.length : result.data.length);
                return result;
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao buscar prompts:', error);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 PromptService - Contando prompts com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                const count = yield this.promptRepository.count(parsedQuery);
                console.log('✅ PromptService - Total de prompts:', count);
                return count;
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao contar prompts:', error);
                throw error;
            }
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 PromptService - Buscando prompt por ID:', id);
            try {
                const prompt = yield this.promptRepository.findById(id);
                if (!prompt) {
                    console.log('❌ PromptService - Prompt não encontrado:', id);
                    throw new common_1.NotFoundException(`Prompt com ID ${id} não encontrado`);
                }
                console.log('✅ PromptService - Prompt encontrado:', prompt.id);
                return prompt;
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao buscar prompt:', error);
                throw error;
            }
        });
    }
    findBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 PromptService - Buscando prompt por slug:', slug);
            try {
                const prompt = yield this.promptRepository.findBySlug(slug);
                if (!prompt) {
                    console.log('❌ PromptService - Prompt não encontrado por slug:', slug);
                    throw new common_1.NotFoundException(`Prompt com slug ${slug} não encontrado`);
                }
                console.log('✅ PromptService - Prompt encontrado por slug:', prompt.id);
                return prompt;
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao buscar prompt por slug:', error);
                throw error;
            }
        });
    }
    update(id, updatePromptDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✏️ PromptService - Atualizando prompt:', id);
            try {
                yield this.findOne(id);
                if (updatePromptDto.name) {
                    const newSlug = this.promptRepository.makeSlug(updatePromptDto.name);
                    const existingPrompt = yield this.promptRepository.findBySlug(newSlug);
                    if (existingPrompt && existingPrompt.id !== id) {
                        throw new common_1.ConflictException('Já existe um prompt com este nome');
                    }
                    updatePromptDto.slug = newSlug;
                }
                const prompt = yield this.promptRepository.update(id, updatePromptDto);
                console.log('✅ PromptService - Prompt atualizado com sucesso:', prompt.id);
                return prompt;
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao atualizar prompt:', error);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ PromptService - Removendo prompt:', id);
            try {
                yield this.promptRepository.delete(id);
                console.log('✅ PromptService - Prompt removido com sucesso:', id);
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao remover prompt:', error);
                throw error;
            }
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('💀 PromptService - Removendo prompt permanentemente:', id);
            try {
                yield this.promptRepository.hardDelete(id);
                console.log('✅ PromptService - Prompt removido permanentemente:', id);
            }
            catch (error) {
                console.error('❌ PromptService - Erro ao remover prompt permanentemente:', error);
                throw error;
            }
        });
    }
};
exports.PromptService = PromptService;
exports.PromptService = PromptService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService])
], PromptService);
//# sourceMappingURL=prompt.service.js.map