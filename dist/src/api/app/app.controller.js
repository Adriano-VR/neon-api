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
exports.AppsController = void 0;
const common_1 = require("@nestjs/common");
const nestjs_zod_1 = require("nestjs-zod");
const app_service_1 = require("./app.service");
const create_app_1 = require("./dto/create-app");
const params_app_1 = require("./dto/params-app");
const update_app_1 = require("./dto/update-app");
let AppsController = class AppsController {
    constructor(appsService) {
        this.appsService = appsService;
    }
    create(createDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.appsService.create(createDto);
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.appsService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.appsService.count(query) };
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.appsService.findOne(params.id);
        });
    }
    findBySlug(params) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.appsService.findBySlug(params.slug);
        });
    }
    update(params, updateDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.appsService.update(params.id, updateDto);
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.appsService.remove(params.id);
            return { message: 'App removido com sucesso' };
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.appsService.hardDelete(params.id);
            return { message: 'App removido permanentemente' };
        });
    }
};
exports.AppsController = AppsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)(new nestjs_zod_1.ZodValidationPipe(create_app_1.CreateAppSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_app_1.CreateAppDto]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_app_1.AppIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_app_1.AppSlugSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_app_1.AppIdSchema))),
    __param(1, (0, common_1.Body)(new nestjs_zod_1.ZodValidationPipe(update_app_1.UpdateAppSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_app_1.UpdateAppDto]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_app_1.AppIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_app_1.AppIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppsController.prototype, "hardDelete", null);
exports.AppsController = AppsController = __decorate([
    (0, common_1.Controller)('apps'),
    __metadata("design:paramtypes", [app_service_1.AppsService])
], AppsController);
//# sourceMappingURL=app.controller.js.map