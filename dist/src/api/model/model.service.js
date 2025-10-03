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
exports.ModelService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ModelService = class ModelService {
    constructor(modelRepository, queryParserService, prisma) {
        this.modelRepository = modelRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ModelService - Iniciando busca de models');
            console.log('📋 ModelService - Query recebida:', JSON.stringify(query, null, 2));
            try {
                const parsedQuery = this.queryParserService.parseQuery(query);
                console.log('🔧 ModelService - Query parseada:', JSON.stringify(parsedQuery, null, 2));
                const result = yield this.modelRepository.findWithQuery(parsedQuery);
                console.log('✅ ModelService - Models encontrados:', result);
                return result;
            }
            catch (error) {
                console.error('❌ ModelService - Erro ao buscar models:', error);
                console.error('❌ ModelService - Stack trace:', error.stack);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.modelRepository.count(parsedQuery);
        });
    }
};
exports.ModelService = ModelService;
exports.ModelService = ModelService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], ModelService);
//# sourceMappingURL=model.service.js.map