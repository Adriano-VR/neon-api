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
exports.CredentialService = void 0;
const common_1 = require("@nestjs/common");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const wuzapi_1 = require("../app/whatsapp-web/wuzapi");
let CredentialService = class CredentialService {
    constructor(credentialRepository, queryParserService, wuzapiAdminService) {
        this.credentialRepository = credentialRepository;
        this.queryParserService = queryParserService;
        this.wuzapiAdminService = wuzapiAdminService;
    }
    create(createDto) {
        return __awaiter(this, void 0, void 0, function* () {
            const { selectedTools, agentId, mcpServerId, workspaceId } = createDto, rest = __rest(createDto, ["selectedTools", "agentId", "mcpServerId", "workspaceId"]);
            const data = Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, rest), (selectedTools && {
                tools: [...selectedTools],
            })), (agentId && {
                agent: {
                    connect: { id: agentId },
                },
            })), (mcpServerId && {
                mcpServer: {
                    connect: { id: mcpServerId },
                },
            })), (workspaceId && {
                workspace: {
                    connect: { id: workspaceId },
                },
            }));
            try {
                const result = yield this.credentialRepository.create(data);
                console.log('✅ CredentialService - Credencial criada com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ CredentialService - Erro ao criar credencial:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 CredentialService - Query recebida:', query);
            const parsedQuery = this.queryParserService.parseQuery(query);
            console.log('🔍 CredentialService - Query parseada:', parsedQuery);
            const result = yield this.credentialRepository.findWithQuery(parsedQuery);
            console.log('✅ CredentialService - Resultado:', result);
            return result;
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.credentialRepository.count(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = yield this.credentialRepository.findById(id);
            if (!entity) {
                throw new common_1.NotFoundException(`Credential com ID ${id} não encontrada`);
            }
            return entity;
        });
    }
    findByUuid(uuid) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = yield this.credentialRepository.findOne({ id: uuid });
            if (!entity) {
                throw new common_1.NotFoundException(`Credential com UUID ${uuid} não encontrada`);
            }
            return entity;
        });
    }
    update(id, updateDto, include) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 CredentialService - Iniciando atualização da credencial:', id);
            console.log('📦 CredentialService - Dados de atualização:', updateDto);
            yield this.findOne(id);
            console.log('✅ CredentialService - Credencial encontrada, procedendo com atualização');
            const parsedInclude = include ? this.queryParserService.parseQuery({ include }) : undefined;
            console.log('📦 CredentialService - Include parseado:', parsedInclude);
            const result = yield this.credentialRepository.update(id, updateDto, parsedInclude === null || parsedInclude === void 0 ? void 0 : parsedInclude.include);
            console.log('✅ CredentialService - Credencial atualizada com sucesso:', result);
            return result;
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.credentialRepository.delete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const res = yield this.credentialRepository.hardDelete(id);
            const wuzapiUserId = (_a = res.settings) === null || _a === void 0 ? void 0 : _a.id;
            console.log("Credencial Deletada Permanentemente: ", res);
            if (wuzapiUserId) {
                const resWuzapi = yield this.wuzapiAdminService.deleteUser("", wuzapiUserId);
                console.log("Usuário Wuzapi Deletado: ", resWuzapi);
            }
            return res;
        });
    }
    findByWuzapiToken(wuzapiToken) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = yield this.credentialRepository.findOne({
                settings: {
                    path: ['token'],
                    equals: wuzapiToken
                },
            });
            return entity;
        });
    }
};
exports.CredentialService = CredentialService;
exports.CredentialService = CredentialService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        wuzapi_1.WuzapiAdminService])
], CredentialService);
//# sourceMappingURL=credential.service.js.map