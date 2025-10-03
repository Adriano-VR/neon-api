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
exports.AppsService = void 0;
const common_1 = require("@nestjs/common");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let AppsService = class AppsService {
    constructor(appRepository, queryParserService) {
        this.appRepository = appRepository;
        this.queryParserService = queryParserService;
    }
    create(createDto) {
        return __awaiter(this, void 0, void 0, function* () {
            const slug = createDto.slug || this.appRepository.makeSlug(createDto.name);
            const existing = yield this.appRepository.findOne({ slug });
            if (existing) {
                throw new common_1.ConflictException('Já existe um app com este slug');
            }
            return this.appRepository.create(Object.assign(Object.assign({}, createDto), { slug }));
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.appRepository.findWithQuery(parsedQuery);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const parsedQuery = this.queryParserService.parseQuery(query);
            return this.appRepository.count(parsedQuery);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = yield this.appRepository.findById(id);
            if (!entity) {
                throw new common_1.NotFoundException(`App com ID ${id} não encontrado`);
            }
            return entity;
        });
    }
    findBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = yield this.appRepository.findOne({ slug });
            if (!entity) {
                throw new common_1.NotFoundException(`App com slug ${slug} não encontrado`);
            }
            return entity;
        });
    }
    update(id, updateDto) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.findOne(id);
            if (updateDto.slug) {
                const existing = yield this.appRepository.findOne({
                    slug: updateDto.slug,
                });
                if (existing && existing.id !== id) {
                    throw new common_1.ConflictException('Já existe um app com este slug');
                }
            }
            return this.appRepository.update(id, updateDto);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.appRepository.delete(id);
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.appRepository.hardDelete(id);
        });
    }
};
exports.AppsService = AppsService;
exports.AppsService = AppsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService])
], AppsService);
//# sourceMappingURL=app.service.js.map