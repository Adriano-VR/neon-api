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
exports.ProjectController = void 0;
const common_1 = require("@nestjs/common");
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const project_service_1 = require("./project.service");
const create_project_1 = require("./dto/create-project");
const params_project_1 = require("./dto/params-project");
const update_project_1 = require("./dto/update-project");
let ProjectController = class ProjectController {
    constructor(projectService) {
        this.projectService = projectService;
    }
    create(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 ProjectController - Recebendo requisição para criar project');
                console.log('📋 ProjectController - Body recebido:', body);
                console.log('👤 ProjectController - Request user:', req === null || req === void 0 ? void 0 : req.user);
                const validatedData = create_project_1.CreateProjectSchema.parse(body);
                console.log('✅ ProjectController - Dados validados:', validatedData);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 ProjectController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ ProjectController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                const projectData = Object.assign(Object.assign({}, validatedData), { createdBy: userId });
                console.log('🚀 ProjectController - Chamando service para criar project');
                const result = yield this.projectService.create(projectData);
                console.log('✅ ProjectController - Project criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ ProjectController - Erro ao criar project:', error);
                if (error instanceof zod_1.ZodError) {
                    throw new common_1.BadRequestException({
                        message: 'Dados de entrada inválidos',
                        errors: error.errors.map((err) => ({
                            field: err.path.join('.'),
                            message: err.message,
                        })),
                    });
                }
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📋 ProjectController - Listando projects com query:', query);
            return this.projectService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔢 ProjectController - Contando projects com query:', query);
            return this.projectService.count(query);
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectController - Buscando project por ID:', params.id);
            return this.projectService.findOne(params.id);
        });
    }
    findByName(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 ProjectController - Buscando project por nome:', params.name);
            return this.projectService.findByName(params.name);
        });
    }
    update(params, updateProjectDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('✏️ ProjectController - Atualizando project:', params.id);
            return this.projectService.update(params.id, updateProjectDto);
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ ProjectController - Removendo project:', params.id);
            return this.projectService.remove(params.id);
        });
    }
};
exports.ProjectController = ProjectController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProjectController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_1.ProjectIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('name/:name'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_1.ProjectNameSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectController.prototype, "findByName", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_1.ProjectIdSchema))),
    __param(1, (0, common_1.Body)(new nestjs_zod_1.ZodValidationPipe(update_project_1.UpdateProjectSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProjectController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_project_1.ProjectIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectController.prototype, "remove", null);
exports.ProjectController = ProjectController = __decorate([
    (0, common_1.Controller)('projects'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [project_service_1.ProjectService])
], ProjectController);
//# sourceMappingURL=project.controller.js.map