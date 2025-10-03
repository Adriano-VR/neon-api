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
exports.StorageController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const upload_service_1 = require("../../common/services/upload.service");
const create_file_1 = require("../file/dto/create-file");
const file_service_1 = require("../file/file.service");
const create_vector_file_1 = require("../vector-file/dto/create-vector-file");
const vector_file_service_1 = require("../vector-file/vector-file.service");
const create_storage_1 = require("./dto/create-storage");
const params_storage_1 = require("./dto/params-storage");
const update_storage_1 = require("./dto/update-storage");
const storage_service_1 = require("./storage.service");
const FileUploadSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Nome é obrigatório')
        .max(255, 'Nome deve ter no máximo 255 caracteres')
        .trim(),
});
let StorageController = class StorageController {
    constructor(storageService, vectorFileService, fileService, uploadService) {
        this.storageService = storageService;
        this.vectorFileService = vectorFileService;
        this.fileService = fileService;
        this.uploadService = uploadService;
    }
    handleValidationError(error) {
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
    create(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 StorageController - Recebendo requisição para criar Storage');
                console.log('📋 StorageController - Body recebido:', body);
                console.log('👤 StorageController - Request user:', req === null || req === void 0 ? void 0 : req.user);
                const validatedData = create_storage_1.CreateStorageSchema.parse(body);
                console.log('✅ StorageController - Dados validados:', validatedData);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 StorageController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ StorageController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                console.log('🚀 StorageController - Chamando service para criar Storage');
                const result = yield this.storageService.create(validatedData, userId);
                console.log('✅ StorageController - Storage criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ StorageController - Erro ao criar Storage:', error);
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
            return this.storageService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.storageService.count(query) };
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                return this.storageService.findOne(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 StorageController - Recebendo requisição para atualizar Storage', params.id, body);
            console.log('🔍 Tipo do body:', typeof body);
            console.log('🔍 Keys do body:', Object.keys(body));
            try {
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                console.log('🔍 Antes da validação UpdateStorageSchema');
                const validationResult = update_storage_1.UpdateStorageSchema.safeParse(body);
                if (!validationResult.success) {
                    console.log('❌ Erro na validação:', validationResult.error.errors);
                    throw validationResult.error;
                }
                const validatedData = validationResult.data;
                console.log('✅ Validação bem-sucedida. ValidatedData:', validatedData);
                console.log('🔍 Keys do validatedData:', Object.keys(validatedData));
                return this.storageService.update(validatedParams.id, validatedData);
            }
            catch (error) {
                console.log('🚨 Erro capturado:', error);
                this.handleValidationError(error);
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                yield this.storageService.remove(validatedParams.id);
                return { message: 'Storage removido com sucesso' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                yield this.storageService.hardDelete(validatedParams.id);
                return { message: 'Storage removido permanentemente' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    createFile(params, body, file, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 StorageController - Recebendo requisição para upload de arquivo');
                console.log('📋 StorageController - Params:', params);
                console.log('📋 StorageController - Body recebido:', body);
                console.log('📁 StorageController - Arquivo recebido:', {
                    originalname: file === null || file === void 0 ? void 0 : file.originalname,
                    mimetype: file === null || file === void 0 ? void 0 : file.mimetype,
                    size: file === null || file === void 0 ? void 0 : file.size,
                });
                if (!file) {
                    throw new common_1.BadRequestException('Arquivo não foi enviado');
                }
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                const storageId = validatedParams.id;
                const validatedFormData = FileUploadSchema.parse(body);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 StorageController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ StorageController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                const storage = yield this.storageService.findOne(storageId);
                if (!storage) {
                    throw new common_1.BadRequestException('Storage não encontrado');
                }
                let fileKey, publicUrl;
                try {
                    console.log('🚀 StorageController - Tentando upload para Digital Ocean Spaces...');
                    const uploadResult = yield this.uploadService.uploadKnowledgeFile(file, storage.workspaceId, storageId, validatedFormData.name || file.originalname);
                    fileKey = uploadResult.fileKey;
                    publicUrl = uploadResult.publicUrl;
                    console.log('✅ StorageController - Upload para Digital Ocean Spaces concluído:', { fileKey, publicUrl });
                }
                catch (uploadError) {
                    console.warn('⚠️ StorageController - Erro no upload para Digital Ocean Spaces, usando fallback:', uploadError.message);
                    fileKey = `uploads/${storageId}/${Date.now()}-${file.originalname}`;
                    publicUrl = null;
                    console.log('📁 StorageController - Usando fallback local:', fileKey);
                }
                const vectorFileData = {
                    name: validatedFormData.name || file.originalname,
                    url: publicUrl,
                    usage: {
                        size: file.size,
                    },
                    size: file.size,
                    storageId: storageId,
                };
                const validatedData = create_vector_file_1.CreateVectorFileSchema.parse(vectorFileData);
                console.log('✅ StorageController - Dados validados:', validatedData);
                console.log('🚀 StorageController - Chamando VectorFileService para criar arquivo');
                const result = yield this.vectorFileService.create(validatedData, userId);
                console.log('✅ StorageController - VectorFile criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ StorageController - Erro ao criar VectorFile:', error);
                this.handleValidationError(error);
            }
        });
    }
    createRegularFile(params, body, file, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 StorageController - Recebendo requisição para upload de arquivo regular');
                console.log('📋 StorageController - Params:', params);
                console.log('📋 StorageController - Body recebido:', body);
                console.log('📁 StorageController - Arquivo recebido:', {
                    originalname: file === null || file === void 0 ? void 0 : file.originalname,
                    mimetype: file === null || file === void 0 ? void 0 : file.mimetype,
                    size: file === null || file === void 0 ? void 0 : file.size,
                    storageId: body === null || body === void 0 ? void 0 : body.storageId,
                    agentId: body === null || body === void 0 ? void 0 : body.agentId,
                    uploadToAgno: body === null || body === void 0 ? void 0 : body.uploadToAgno,
                    uploadToVoltagent: body === null || body === void 0 ? void 0 : body.uploadToVoltagent,
                });
                if (!file) {
                    throw new common_1.BadRequestException('Arquivo não foi enviado');
                }
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                const storageId = validatedParams.id;
                const validatedFormData = FileUploadSchema.parse(body);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 StorageController - User ID extraído:', userId);
                if (!userId) {
                    console.error('❌ StorageController - User ID não encontrado na requisição');
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                const storage = yield this.storageService.findOne(storageId);
                if (!storage) {
                    throw new common_1.BadRequestException('Storage não encontrado');
                }
                let fileKey, publicUrl;
                try {
                    console.log('🚀 StorageController - Tentando upload para Digital Ocean Spaces...');
                    const uploadResult = yield this.uploadService.uploadKnowledgeFile(file, storage.workspaceId, storageId, validatedFormData.name || file.originalname);
                    fileKey = uploadResult.fileKey;
                    publicUrl = uploadResult.publicUrl;
                    console.log('✅ StorageController - Upload para Digital Ocean Spaces concluído:', { fileKey, publicUrl });
                }
                catch (uploadError) {
                    console.warn('⚠️ StorageController - Erro no upload para Digital Ocean Spaces, usando fallback:', uploadError.message);
                    fileKey = `uploads/${storageId}/${Date.now()}-${file.originalname}`;
                    publicUrl = null;
                    console.log('📁 StorageController - Usando fallback local:', fileKey);
                }
                const fileData = {
                    name: validatedFormData.name || file.originalname,
                    url: publicUrl || fileKey,
                    size: file.size,
                    storageId: storageId,
                };
                const validatedData = create_file_1.CreateFileSchema.parse(fileData);
                console.log('✅ StorageController - Dados validados:', validatedData);
                console.log('🚀 StorageController - Chamando FileService para criar arquivo');
                const result = yield this.fileService.create(validatedData, userId);
                console.log('✅ StorageController - File criado com sucesso:', result.id);
                const uploadToAgno = () => __awaiter(this, void 0, void 0, function* () {
                    const response = yield fetch(`http://localhost:8002/api/v1/agents/${body.agentId}/knowledge-base`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            vector_store: {
                                files: [
                                    {
                                        id: result.id,
                                        name: file.originalname,
                                        url: publicUrl,
                                        storageId: storageId,
                                        agentId: body.agentId,
                                    },
                                ],
                            },
                        }),
                    });
                });
                const uploadToVoltagent = () => __awaiter(this, void 0, void 0, function* () {
                    console.log(publicUrl, 'publicUrl to sent to voltagent');
                    console.log(result, 'result to sent to voltagent');
                    const response = yield fetch(`${process.env.AGENTVOLT_BASE_URL}/api/${body.agentId}/embeddings`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            vector_store: {
                                files: [
                                    {
                                        id: result.id,
                                        name: file.originalname,
                                        url: publicUrl,
                                        storageId: storageId,
                                        agentId: body.agentId,
                                    },
                                ],
                            },
                        }),
                    });
                    const res = yield response.json();
                    console.log(res, 'response from voltagent');
                });
                if (body.uploadToAgno) {
                    uploadToAgno();
                }
                if (body.uploadToVoltagent) {
                    uploadToVoltagent();
                }
                return result;
            }
            catch (error) {
                console.error('❌ StorageController - Erro ao criar File:', error);
                this.handleValidationError(error);
            }
        });
    }
    getFiles(params, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 StorageController - Listando arquivos do Storage');
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                const storageId = validatedParams.id;
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                if (!userId) {
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                console.log('🚀 StorageController - Chamando VectorFileService para buscar arquivos');
                const result = yield this.vectorFileService.findByStoreId(storageId, userId);
                console.log(`✅ StorageController - ${result.length} arquivos encontrados`);
                return result;
            }
            catch (error) {
                console.error('❌ StorageController - Erro ao listar arquivos:', error);
                this.handleValidationError(error);
            }
        });
    }
    getRegularFiles(params, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 StorageController - Listando arquivos regulares do Storage');
                const validatedParams = params_storage_1.StorageIdSchema.parse(params);
                const storageId = validatedParams.id;
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                if (!userId) {
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                console.log('🚀 StorageController - Chamando FileService para buscar arquivos regulares');
                const result = yield this.fileService.findByStoreId(storageId, userId);
                console.log(`✅ StorageController - ${result.length} arquivos regulares encontrados`);
                return result;
            }
            catch (error) {
                console.error('❌ StorageController - Erro ao listar arquivos regulares:', error);
                this.handleValidationError(error);
            }
        });
    }
};
exports.StorageController = StorageController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "hardDelete", null);
__decorate([
    (0, common_1.Post)(':id/files'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "createFile", null);
__decorate([
    (0, common_1.Post)(':id/regular-files'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "createRegularFile", null);
__decorate([
    (0, common_1.Get)(':id/files'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "getFiles", null);
__decorate([
    (0, common_1.Get)(':id/regular-files'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StorageController.prototype, "getRegularFiles", null);
exports.StorageController = StorageController = __decorate([
    (0, common_1.Controller)('storages'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [storage_service_1.StorageService,
        vector_file_service_1.VectorFileService,
        file_service_1.FileService,
        upload_service_1.UploadService])
], StorageController);
//# sourceMappingURL=storage.controller.js.map