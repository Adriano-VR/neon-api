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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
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
exports.PromptController = void 0;
const common_1 = require("@nestjs/common");
const nestjs_zod_1 = require("nestjs-zod");
const create_prompt_1 = require("./dto/create-prompt");
const params_prompt_1 = require("./dto/params-prompt");
const update_prompt_1 = require("./dto/update-prompt");
const prompt_service_1 = require("./prompt.service");
let PromptController = class PromptController {
    constructor(promptService) {
        this.promptService = promptService;
    }
    create(createPromptDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 PromptController - Criando novo prompt:', createPromptDto.name);
            return this.promptService.create(createPromptDto);
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📋 PromptController - Listando prompts com query:', query);
            return this.promptService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 PromptController - Contando prompts com query:', query);
            return { count: yield this.promptService.count(query) };
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 PromptController - Buscando prompt por ID:', params.id);
            return this.promptService.findOne(params.id);
        });
    }
    findBySlug(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 PromptController - Buscando prompt por slug:', params.slug);
            return this.promptService.findBySlug(params.slug);
        });
    }
    update(params, updatePromptDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✏️ PromptController - Atualizando prompt:', params.id);
            return this.promptService.update(params.id, updatePromptDto);
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ PromptController - Removendo prompt:', params.id);
            yield this.promptService.remove(params.id);
            return { message: 'Prompt removido com sucesso' };
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('💀 PromptController - Removendo prompt permanentemente:', params.id);
            yield this.promptService.hardDelete(params.id);
            return { message: 'Prompt removido permanentemente' };
        });
    }
};
exports.PromptController = PromptController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)(new nestjs_zod_1.ZodValidationPipe(create_prompt_1.CreatePromptSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_prompt_1.PromptIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_prompt_1.PromptSlugSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_prompt_1.PromptIdSchema))),
    __param(1, (0, common_1.Body)(new nestjs_zod_1.ZodValidationPipe(update_prompt_1.UpdatePromptSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_prompt_1.PromptIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_prompt_1.PromptIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PromptController.prototype, "hardDelete", null);
exports.PromptController = PromptController = __decorate([
    (0, common_1.Controller)('prompts'),
    __metadata("design:paramtypes", [prompt_service_1.PromptService])
], PromptController);
//# sourceMappingURL=prompt.controller.js.map