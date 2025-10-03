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
exports.ProjectStageService = void 0;
const common_1 = require("@nestjs/common");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ProjectStageService = class ProjectStageService {
    constructor(projectStageRepository, queryParserService) {
        this.projectStageRepository = projectStageRepository;
        this.queryParserService = queryParserService;
    }
    create(createProjectStageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ProjectStageService - Iniciando criação do project stage:', createProjectStageDto);
            try {
                const projectStage = yield this.projectStageRepository.create(createProjectStageDto);
                console.log('✅ ProjectStageService - Project stage criado com sucesso:', projectStage.id);
                return projectStage;
            }
            catch (error) {
                console.error('❌ ProjectStageService - Erro ao criar project stage:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📋 ProjectStageService - Buscando project stages com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                const result = yield this.projectStageRepository.findWithQuery(parsedQuery);
                console.log('✅ ProjectStageService - Project stages encontrados:', Array.isArray(result) ? result.length : result.data.length);
                return result;
            }
            catch (error) {
                console.error('❌ ProjectStageService - Erro ao buscar project stages:', error);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 ProjectStageService - Contando project stages com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                const count = yield this.projectStageRepository.count(parsedQuery);
                console.log('✅ ProjectStageService - Total de project stages:', count);
                return count;
            }
            catch (error) {
                console.error('❌ ProjectStageService - Erro ao contar project stages:', error);
                throw error;
            }
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectStageService - Buscando project stage por ID:', id);
            try {
                const projectStage = yield this.projectStageRepository.findById(id);
                if (!projectStage) {
                    console.log('❌ ProjectStageService - Project stage não encontrado:', id);
                    throw new common_1.NotFoundException(`Project Stage com ID ${id} não encontrado`);
                }
                console.log('✅ ProjectStageService - Project stage encontrado:', projectStage.id);
                return projectStage;
            }
            catch (error) {
                console.error('❌ ProjectStageService - Erro ao buscar project stage:', error);
                throw error;
            }
        });
    }
    findByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectStageService - Buscando project stage por nome:', name);
            try {
                const projectStage = yield this.projectStageRepository.findOne({
                    name,
                });
                if (!projectStage) {
                    console.log('❌ ProjectStageService - Project stage não encontrado por nome:', name);
                    throw new common_1.NotFoundException(`Project Stage com nome ${name} não encontrado`);
                }
                console.log('✅ ProjectStageService - Project stage encontrado por nome:', projectStage.id);
                return projectStage;
            }
            catch (error) {
                console.error('❌ ProjectStageService - Erro ao buscar project stage por nome:', error);
                throw error;
            }
        });
    }
    update(id, updateProjectStageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✏️ ProjectStageService - Atualizando project stage:', id);
            try {
                const projectStage = yield this.projectStageRepository.update(id, updateProjectStageDto);
                console.log('✅ ProjectStageService - Project stage atualizado com sucesso:', projectStage.id);
                return projectStage;
            }
            catch (error) {
                console.error('❌ ProjectStageService - Erro ao atualizar project stage:', error);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ ProjectStageService - Removendo project stage:', id);
            try {
                yield this.projectStageRepository.delete(id);
                console.log('✅ ProjectStageService - Project stage removido com sucesso:', id);
            }
            catch (error) {
                console.error('❌ ProjectStageService - Erro ao remover project stage:', error);
                throw error;
            }
        });
    }
};
exports.ProjectStageService = ProjectStageService;
exports.ProjectStageService = ProjectStageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService])
], ProjectStageService);
//# sourceMappingURL=project-stage.service.js.map