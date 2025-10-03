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
exports.ProjectService = void 0;
const common_1 = require("@nestjs/common");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ProjectService = class ProjectService {
    constructor(projectRepository, queryParserService) {
        this.projectRepository = projectRepository;
        this.queryParserService = queryParserService;
    }
    create(createProjectDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ProjectService - Iniciando criação do project:', createProjectDto);
            try {
                const project = yield this.projectRepository.create(createProjectDto);
                console.log('✅ ProjectService - Project criado com sucesso:', project.id);
                return project;
            }
            catch (error) {
                console.error('❌ ProjectService - Erro ao criar project:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📋 ProjectService - Buscando projects com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                const result = yield this.projectRepository.findWithQuery(parsedQuery);
                console.log('✅ ProjectService - Projects encontrados:', Array.isArray(result) ? result.length : result.data.length);
                return result;
            }
            catch (error) {
                console.error('❌ ProjectService - Erro ao buscar projects:', error);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 ProjectService - Contando projects com query:', query);
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                const count = yield this.projectRepository.count(parsedQuery);
                console.log('✅ ProjectService - Total de projects:', count);
                return count;
            }
            catch (error) {
                console.error('❌ ProjectService - Erro ao contar projects:', error);
                throw error;
            }
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectService - Buscando project por ID:', id);
            try {
                const project = yield this.projectRepository.findById(id);
                if (!project) {
                    console.log('❌ ProjectService - Project não encontrado:', id);
                    throw new common_1.NotFoundException(`Project com ID ${id} não encontrado`);
                }
                console.log('✅ ProjectService - Project encontrado:', project.id);
                return project;
            }
            catch (error) {
                console.error('❌ ProjectService - Erro ao buscar project:', error);
                throw error;
            }
        });
    }
    findByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectService - Buscando project por nome:', name);
            try {
                const project = yield this.projectRepository.findOne({ name });
                if (!project) {
                    console.log('❌ ProjectService - Project não encontrado por nome:', name);
                    throw new common_1.NotFoundException(`Project com nome ${name} não encontrado`);
                }
                console.log('✅ ProjectService - Project encontrado por nome:', project.id);
                return project;
            }
            catch (error) {
                console.error('❌ ProjectService - Erro ao buscar project por nome:', error);
                throw error;
            }
        });
    }
    update(id, updateProjectDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✏️ ProjectService - Atualizando project:', id);
            try {
                const project = yield this.projectRepository.update(id, updateProjectDto);
                console.log('✅ ProjectService - Project atualizado com sucesso:', project.id);
                return project;
            }
            catch (error) {
                console.error('❌ ProjectService - Erro ao atualizar project:', error);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ ProjectService - Removendo project:', id);
            try {
                yield this.projectRepository.delete(id);
                console.log('✅ ProjectService - Project removido com sucesso:', id);
            }
            catch (error) {
                console.error('❌ ProjectService - Erro ao remover project:', error);
                throw error;
            }
        });
    }
};
exports.ProjectService = ProjectService;
exports.ProjectService = ProjectService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService])
], ProjectService);
//# sourceMappingURL=project.service.js.map