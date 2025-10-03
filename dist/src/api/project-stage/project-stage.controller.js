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
exports.ProjectStageController = void 0;
const common_1 = require("@nestjs/common");
const nestjs_zod_1 = require("nestjs-zod");
const project_stage_service_1 = require("./project-stage.service");
const create_project_stage_1 = require("./dto/create-project-stage");
const params_project_stage_1 = require("./dto/params-project-stage");
const update_project_stage_1 = require("./dto/update-project-stage");
let ProjectStageController = class ProjectStageController {
    constructor(projectStageService) {
        this.projectStageService = projectStageService;
    }
    create(createProjectStageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.projectStageService.create(createProjectStageDto);
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📋 ProjectStageController - Listando project stages com query:', query);
            return this.projectStageService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 ProjectStageController - Contando project stages com query:', query);
            return this.projectStageService.count(query);
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectStageController - Buscando project stage por ID:', params.id);
            return this.projectStageService.findOne(params.id);
        });
    }
    findByName(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectStageController - Buscando project stage por nome:', params.name);
            return this.projectStageService.findByName(params.name);
        });
    }
    update(params, updateProjectStageDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✏️ ProjectStageController - Atualizando project stage:', params.id);
            return this.projectStageService.update(params.id, updateProjectStageDto);
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ ProjectStageController - Removendo project stage:', params.id);
            return this.projectStageService.remove(params.id);
        });
    }
};
exports.ProjectStageController = ProjectStageController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)(new nestjs_zod_1.ZodValidationPipe(create_project_stage_1.CreateProjectStageSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectStageController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectStageController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectStageController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_stage_1.ProjectStageIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectStageController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('name/:name'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_stage_1.ProjectStageNameSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectStageController.prototype, "findByName", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_stage_1.ProjectStageIdSchema))),
    __param(1, (0, common_1.Body)(new nestjs_zod_1.ZodValidationPipe(update_project_stage_1.UpdateProjectStageSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProjectStageController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_stage_1.ProjectStageIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectStageController.prototype, "remove", null);
exports.ProjectStageController = ProjectStageController = __decorate([
    (0, common_1.Controller)('project-stages'),
    __metadata("design:paramtypes", [project_stage_service_1.ProjectStageService])
], ProjectStageController);
//# sourceMappingURL=project-stage.controller.js.map