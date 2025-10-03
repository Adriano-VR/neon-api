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
exports.UploadController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const upload_service_1 = require("../../common/services/upload.service");
let UploadController = class UploadController {
    constructor(uploadService) {
        this.uploadService = uploadService;
    }
    uploadProfilePicture(req, file) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('📤 [UploadController] Upload de foto de perfil iniciado...');
            console.log('👤 User ID:', (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
            console.log('🔐 Auth Headers:', req.headers.authorization);
            console.log('🍪 Cookies:', req.headers.cookie);
            if (!file) {
                console.error('❌ [UploadController] Nenhum arquivo enviado');
                throw new common_1.BadRequestException('Nenhum arquivo enviado');
            }
            console.log('📁 File Info:', {
                originalname: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
            });
            if (!this.uploadService.validateImageFile(file)) {
                console.error('❌ [UploadController] Arquivo inválido');
                throw new common_1.BadRequestException('Arquivo inválido. Apenas imagens JPEG, PNG ou WebP até 5MB são permitidas.');
            }
            try {
                const { fileKey, publicUrl } = yield this.uploadService.uploadFile(file, 'profile-pictures');
                console.log('✅ [UploadController] Upload de foto de perfil concluído');
                console.log('🔑 File Key:', fileKey);
                console.log('🌐 URL pública:', publicUrl);
                return {
                    fileKey,
                    publicUrl,
                    message: 'Foto de perfil enviada com sucesso',
                };
            }
            catch (error) {
                console.error('❌ [UploadController] Erro no upload:', error.message);
                throw new common_1.HttpException(`Erro no upload: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    uploadKnowledgeFile(req, workspaceId, vectorStorageId, body, file) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('📚 [UploadController] Upload de arquivo de conhecimento iniciado...');
            console.log('👤 User ID:', (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
            console.log('🏢 Workspace ID:', workspaceId);
            console.log('🗄️ Vector Storage ID:', vectorStorageId);
            if (!file) {
                console.error('❌ [UploadController] Nenhum arquivo enviado');
                throw new common_1.BadRequestException('Nenhum arquivo enviado');
            }
            console.log('📁 File Info:', {
                originalname: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
                customName: body.fileName,
            });
            if (!this.uploadService.validateKnowledgeFile(file)) {
                console.error('❌ [UploadController] Arquivo de conhecimento inválido');
                throw new common_1.BadRequestException('Arquivo inválido. Apenas PDF, DOC, DOCX, TXT, MD, CSV ou JSON até 50MB são permitidos.');
            }
            try {
                const { fileKey, publicUrl } = yield this.uploadService.uploadKnowledgeFile(file, workspaceId, vectorStorageId, body.fileName);
                console.log('✅ [UploadController] Upload de arquivo de conhecimento concluído');
                console.log('🔑 File Key:', fileKey);
                console.log('🌐 URL pública:', publicUrl);
                return {
                    fileKey,
                    publicUrl,
                    fileName: body.fileName || file.originalname,
                    size: file.size,
                    mimeType: file.mimetype,
                    workspaceId,
                    vectorStorageId,
                    message: 'Arquivo de conhecimento enviado com sucesso',
                };
            }
            catch (error) {
                console.error('❌ [UploadController] Erro no upload de conhecimento:', error.message);
                throw new common_1.HttpException(`Erro no upload de conhecimento: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    uploadWorkspaceFile(req, workspaceId, body, file) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            console.log('🏢 [UploadController] Upload de arquivo para workspace iniciado...');
            console.log('👤 User ID:', (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
            console.log('🏢 Workspace ID:', workspaceId);
            console.log('📁 Folder:', body.folder || 'general');
            if (!file) {
                console.error('❌ [UploadController] Nenhum arquivo enviado');
                throw new common_1.BadRequestException('Nenhum arquivo enviado');
            }
            console.log('📁 File Info:', {
                originalname: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
            });
            try {
                const { fileKey, publicUrl } = yield this.uploadService.uploadFile(file, body.folder || 'general', workspaceId);
                console.log('✅ [UploadController] Upload para workspace concluído');
                console.log('🔑 File Key:', fileKey);
                console.log('🌐 URL pública:', publicUrl);
                return {
                    fileKey,
                    publicUrl,
                    fileName: file.originalname,
                    size: file.size,
                    mimeType: file.mimetype,
                    workspaceId,
                    folder: body.folder || 'general',
                    message: 'Arquivo enviado para workspace com sucesso',
                };
            }
            catch (error) {
                console.error('❌ [UploadController] Erro no upload para workspace:', error.message);
                throw new common_1.HttpException(`Erro no upload para workspace: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    deleteFile(fileKey) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ [UploadController] Deletando arquivo:', fileKey);
            try {
                yield this.uploadService.deleteFile(fileKey);
                console.log('✅ [UploadController] Arquivo deletado com sucesso');
                return {
                    message: 'Arquivo deletado com sucesso',
                    fileKey,
                };
            }
            catch (error) {
                console.error('❌ [UploadController] Erro ao deletar arquivo:', error.message);
                throw new common_1.HttpException(`Erro ao deletar arquivo: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    generateDownloadUrl(fileKey) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📥 [UploadController] Gerando URL de download para:', fileKey);
            try {
                const downloadUrl = yield this.uploadService.generateDownloadUrl(fileKey);
                console.log('✅ [UploadController] URL de download gerada com sucesso');
                return {
                    downloadUrl,
                    fileKey,
                    expiresIn: 3600,
                };
            }
            catch (error) {
                console.error('❌ [UploadController] Erro ao gerar URL de download:', error.message);
                throw new common_1.HttpException(`Erro ao gerar URL de download: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    testUpload(file) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🧪 [UploadController] Teste de upload iniciado...');
            if (!file) {
                throw new common_1.BadRequestException('Nenhum arquivo enviado');
            }
            console.log('📁 File Info:', {
                originalname: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
            });
            try {
                const { fileKey, publicUrl } = yield this.uploadService.uploadFile(file, 'test');
                console.log('✅ [UploadController] Teste de upload concluído');
                console.log('🔑 File Key:', fileKey);
                console.log('🌐 URL pública:', publicUrl);
                return {
                    fileKey,
                    publicUrl,
                    message: 'Teste de upload realizado com sucesso',
                };
            }
            catch (error) {
                console.error('❌ [UploadController] Erro no teste de upload:', error.message);
                throw new common_1.HttpException(`Erro no teste de upload: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
};
exports.UploadController = UploadController;
__decorate([
    (0, common_1.Post)('profile-picture'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Upload de foto de perfil' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UploadController.prototype, "uploadProfilePicture", null);
__decorate([
    (0, common_1.Post)('knowledge/:workspaceId/:vectorStorageId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Upload de arquivo para base de conhecimento' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiParam)({ name: 'workspaceId', description: 'ID do workspace' }),
    (0, swagger_1.ApiParam)({ name: 'vectorStorageId', description: 'ID do vector storage' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
                fileName: {
                    type: 'string',
                    description: 'Nome personalizado para o arquivo (opcional)',
                },
            },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('workspaceId')),
    __param(2, (0, common_1.Param)('vectorStorageId')),
    __param(3, (0, common_1.Body)()),
    __param(4, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], UploadController.prototype, "uploadKnowledgeFile", null);
__decorate([
    (0, common_1.Post)('workspace/:workspaceId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Upload de arquivo para workspace específico' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiParam)({ name: 'workspaceId', description: 'ID do workspace' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
                folder: {
                    type: 'string',
                    description: 'Pasta de destino (opcional)',
                },
            },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('workspaceId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object, Object]),
    __metadata("design:returntype", Promise)
], UploadController.prototype, "uploadWorkspaceFile", null);
__decorate([
    (0, common_1.Delete)(':fileKey'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Deletar arquivo' }),
    (0, swagger_1.ApiParam)({ name: 'fileKey', description: 'Chave do arquivo no bucket' }),
    __param(0, (0, common_1.Param)('fileKey')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UploadController.prototype, "deleteFile", null);
__decorate([
    (0, common_1.Get)('download/:fileKey'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Gerar URL de download' }),
    (0, swagger_1.ApiParam)({ name: 'fileKey', description: 'Chave do arquivo no bucket' }),
    __param(0, (0, common_1.Param)('fileKey')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UploadController.prototype, "generateDownloadUrl", null);
__decorate([
    (0, common_1.Post)('test-upload'),
    (0, swagger_1.ApiOperation)({ summary: 'Teste de upload (sem autenticação)' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UploadController.prototype, "testUpload", null);
exports.UploadController = UploadController = __decorate([
    (0, swagger_1.ApiTags)('upload'),
    (0, common_1.Controller)('upload'),
    __metadata("design:paramtypes", [upload_service_1.UploadService])
], UploadController);
//# sourceMappingURL=upload.controller.js.map