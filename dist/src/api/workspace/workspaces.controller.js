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
exports.WorkspacesController = void 0;
const common_1 = require("@nestjs/common");
const nestjs_zod_1 = require("nestjs-zod");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const create_workspace_1 = require("./dto/create-workspace");
const params_workspace_1 = require("./dto/params-workspace");
const update_workspace_1 = require("./dto/update-workspace");
const workspaces_service_1 = require("./workspaces.service");
let WorkspacesController = class WorkspacesController {
    constructor(workspacesService) {
        this.workspacesService = workspacesService;
    }
    create(createWorkspaceDto, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            const profileId = payload.sub;
            console.log('🏗️ Criando workspace para usuário:', profileId);
            console.log('📦 Dados recebidos:', createWorkspaceDto);
            try {
                const validatedData = create_workspace_1.CreateWorkspaceSchema.parse(createWorkspaceDto);
                console.log('✅ CREATE WORKSPACE - Validated data:', validatedData);
                return this.workspacesService.create(validatedData, profileId);
            }
            catch (error) {
                console.error('❌ CREATE WORKSPACE - Validation error:', error);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.workspacesService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.workspacesService.count(query) };
        });
    }
    myWorkspaces(payload) {
        return __awaiter(this, void 0, void 0, function* () {
            const profileId = payload.sub;
            console.log('🔍 Buscando workspaces do usuário:', profileId);
            try {
                const allWorkspaces = yield this.workspacesService.findAll({});
                const allWorkspacesData = Array.isArray(allWorkspaces)
                    ? allWorkspaces
                    : allWorkspaces.data || [];
                console.log('📊 Total de workspaces encontrados:', allWorkspacesData.length || 0);
                const userWorkspaces = yield this.workspacesService.findAll({
                    where: {
                        members: {
                            some: {
                                profileId: profileId,
                            },
                        },
                    },
                    include: {
                        members: true,
                    },
                });
                const userWorkspacesData = Array.isArray(userWorkspaces)
                    ? userWorkspaces
                    : userWorkspaces.data || [];
                console.log('👥 Workspaces do usuário encontrados:', userWorkspacesData.length || 0);
                return userWorkspaces;
            }
            catch (error) {
                console.error('❌ Erro ao buscar workspaces:', error);
                throw error;
            }
        });
    }
    findBySlug(params) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.workspacesService.findBySlug(params.slug);
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.workspacesService.findOne(params.id);
        });
    }
    update(params, updateWorkspaceDto, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            const profileId = payload.sub;
            console.log('✏️ Atualizando workspace:', params.id);
            console.log('👤 Usuário:', profileId);
            console.log('📦 Dados recebidos:', updateWorkspaceDto);
            try {
                const validatedData = update_workspace_1.UpdateWorkspaceSchema.parse(updateWorkspaceDto);
                console.log('✅ UPDATE WORKSPACE - Validated data:', validatedData);
                return this.workspacesService.update(params.id, validatedData, profileId);
            }
            catch (error) {
                console.error('❌ UPDATE WORKSPACE - Validation error:', error);
                throw error;
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.workspacesService.remove(params.id);
            return { message: 'Workspace removido com sucesso' };
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.workspacesService.hardDelete(params.id);
            return { message: 'Workspace removido permanentemente' };
        });
    }
    setDefault(params, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            const profileId = payload.sub;
            console.log('⭐ Definindo workspace como padrão:', params.id);
            console.log('👤 Usuário:', profileId);
            try {
                return this.workspacesService.setDefault(params.id, profileId);
            }
            catch (error) {
                console.error('❌ SET DEFAULT WORKSPACE - Error:', error);
                throw error;
            }
        });
    }
};
exports.WorkspacesController = WorkspacesController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_workspace_1.CreateWorkspaceDto, Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "count", null);
__decorate([
    (0, common_1.Get)('my-workspaces'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "myWorkspaces", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_workspace_1.WorkspaceSlugSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_workspace_1.WorkspaceIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_workspace_1.WorkspaceIdSchema))),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_workspace_1.UpdateWorkspaceDto, Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_workspace_1.WorkspaceIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_workspace_1.WorkspaceIdSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "hardDelete", null);
__decorate([
    (0, common_1.Patch)(':id/set-default'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)(new nestjs_zod_1.ZodValidationPipe(params_workspace_1.WorkspaceIdSchema))),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkspacesController.prototype, "setDefault", null);
exports.WorkspacesController = WorkspacesController = __decorate([
    (0, common_1.Controller)('workspaces'),
    __metadata("design:paramtypes", [workspaces_service_1.WorkspacesService])
], WorkspacesController);
//# sourceMappingURL=workspaces.controller.js.map