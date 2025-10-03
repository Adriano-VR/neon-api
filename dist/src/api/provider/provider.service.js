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
exports.ProviderService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let ProviderService = class ProviderService {
    constructor(providerRepository, queryParserService, prisma) {
        this.providerRepository = providerRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 ProviderService - Iniciando busca de providers');
            console.log('📋 ProviderService - Query recebida:', query);
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log('🔧 ProviderService - Query parseada:', parsedQuery);
            const result = yield this.providerRepository.findWithQuery(parsedQuery);
            console.log('✅ ProviderService - Providers encontrados:', result);
            return result;
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 ProviderService - Contando providers');
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.providerRepository.count(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProviderService - Buscando provider por ID:', id);
            const provider = yield this.providerRepository.findById(id);
            if (!provider) {
                console.log('❌ ProviderService - Provider não encontrado:', id);
                throw new common_1.NotFoundException(`Provider com ID ${id} não encontrado`);
            }
            console.log('✅ ProviderService - Provider encontrado:', provider);
            return provider;
        });
    }
    create(createProviderDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('➕ ProviderService - Criando novo provider');
            console.log('📝 ProviderService - Dados recebidos:', createProviderDto);
            const provider = yield this.providerRepository.create(createProviderDto);
            console.log('✅ ProviderService - Provider criado:', provider);
            return provider;
        });
    }
    update(id, updateProviderDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 ProviderService - Atualizando provider:', id);
            console.log('📝 ProviderService - Dados recebidos:', updateProviderDto);
            yield this.findOne(id);
            const provider = yield this.providerRepository.update(id, updateProviderDto);
            console.log('✅ ProviderService - Provider atualizado:', provider);
            return provider;
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ ProviderService - Deletando provider:', id);
            yield this.findOne(id);
            const provider = yield this.providerRepository.delete(id);
            console.log('✅ ProviderService - Provider deletado:', provider);
            return provider;
        });
    }
};
exports.ProviderService = ProviderService;
exports.ProviderService = ProviderService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], ProviderService);
//# sourceMappingURL=provider.service.js.map