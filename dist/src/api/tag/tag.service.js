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
exports.TagService = void 0;
const common_1 = require("@nestjs/common");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let TagService = class TagService {
    constructor(tagRepository) {
        this.tagRepository = tagRepository;
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 TagService - Criando tag:', data);
            return this.tagRepository.create(data);
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 TagService - Buscando tags com query:', query);
            if (query) {
                const result = yield this.tagRepository.findWithQuery(query);
                return Array.isArray(result) ? result : result.data;
            }
            return this.tagRepository.findAll();
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 TagService - Contando tags com query:', query);
            return this.tagRepository.count(query);
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 TagService - Buscando tag por ID:', id);
            const result = yield this.tagRepository.findById(id);
            if (!result) {
                throw new Error('Tag não encontrada');
            }
            return result;
        });
    }
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 TagService - Atualizando tag:', id, data);
            return this.tagRepository.update(id, data);
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ TagService - Removendo tag:', id);
            yield this.tagRepository.delete(id);
        });
    }
};
exports.TagService = TagService;
exports.TagService = TagService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod])
], TagService);
//# sourceMappingURL=tag.service.js.map