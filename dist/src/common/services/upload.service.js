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
var UploadService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const uuid_1 = require("uuid");
let UploadService = UploadService_1 = class UploadService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(UploadService_1.name);
        this.initializeS3Client();
    }
    initializeS3Client() {
        const region = this.configService.get('DO_SPACES_REGION', 'nyc3');
        const endpoint = this.configService.get('DO_SPACES_ENDPOINT', 'https://nyc3.digitaloceanspaces.com');
        const accessKeyId = this.configService.get('DO_SPACES_ACCESS_KEY_ID');
        const secretAccessKey = this.configService.get('DO_SPACES_SECRET_ACCESS_KEY');
        if (!accessKeyId || !secretAccessKey) {
            this.logger.error('❌ [UploadService] Credenciais do Digital Ocean Spaces não configuradas');
            throw new Error('Credenciais do Digital Ocean Spaces não configuradas');
        }
        this.s3Client = new client_s3_1.S3Client({
            region,
            endpoint,
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
            forcePathStyle: false,
        });
        this.logger.log('🚀 [UploadService] Cliente S3 inicializado com sucesso');
    }
    generateUploadUrl(fileName_1, contentType_1) {
        return __awaiter(this, arguments, void 0, function* (fileName, contentType, folder = 'profile-pictures', workspaceId) {
            try {
                const bucketName = this.configService.get('DO_SPACES_BUCKET_NAME', 'supersquad');
                const fileExtension = fileName.split('.').pop();
                const uniqueFileName = `${(0, uuid_1.v4)()}.${fileExtension}`;
                const fileKey = workspaceId
                    ? `${folder}/${workspaceId}/${uniqueFileName}`
                    : `${folder}/${uniqueFileName}`;
                this.logger.log(`📤 [UploadService] Gerando URL de upload para: ${fileKey}`);
                const command = new client_s3_1.PutObjectCommand({
                    Bucket: bucketName,
                    Key: fileKey,
                    ContentType: contentType,
                    ACL: 'public-read',
                });
                const uploadUrl = yield (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, {
                    expiresIn: 3600,
                });
                const publicUrl = `${this.configService.get('DO_SPACES_ENDPOINT')}/${bucketName}/${fileKey}`;
                this.logger.log(`✅ [UploadService] URL de upload gerada com sucesso: ${fileKey}`);
                return {
                    uploadUrl,
                    fileKey,
                    publicUrl,
                };
            }
            catch (error) {
                this.logger.error(`❌ [UploadService] Erro ao gerar URL de upload: ${error.message}`);
                throw new Error(`Erro ao gerar URL de upload: ${error.message}`);
            }
        });
    }
    deleteFile(fileKey) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const bucketName = this.configService.get('DO_SPACES_BUCKET_NAME', 'supersquad');
                this.logger.log(`🗑️ [UploadService] Deletando arquivo: ${fileKey}`);
                const command = new client_s3_1.DeleteObjectCommand({
                    Bucket: bucketName,
                    Key: fileKey,
                });
                yield this.s3Client.send(command);
                this.logger.log(`✅ [UploadService] Arquivo deletado com sucesso: ${fileKey}`);
            }
            catch (error) {
                this.logger.error(`❌ [UploadService] Erro ao deletar arquivo: ${error.message}`);
                throw new Error(`Erro ao deletar arquivo: ${error.message}`);
            }
        });
    }
    generateDownloadUrl(fileKey_1) {
        return __awaiter(this, arguments, void 0, function* (fileKey, expiresIn = 3600) {
            try {
                const bucketName = this.configService.get('DO_SPACES_BUCKET_NAME', 'supersquad');
                this.logger.log(`📥 [UploadService] Gerando URL de download para: ${fileKey}`);
                const command = new client_s3_1.GetObjectCommand({
                    Bucket: bucketName,
                    Key: fileKey,
                });
                const downloadUrl = yield (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, {
                    expiresIn,
                });
                this.logger.log(`✅ [UploadService] URL de download gerada com sucesso: ${fileKey}`);
                return downloadUrl;
            }
            catch (error) {
                this.logger.error(`❌ [UploadService] Erro ao gerar URL de download: ${error.message}`);
                throw new Error(`Erro ao gerar URL de download: ${error.message}`);
            }
        });
    }
    extractFileKeyFromUrl(url) {
        try {
            const bucketName = this.configService.get('DO_SPACES_BUCKET_NAME', 'supersquad');
            const endpoint = this.configService.get('DO_SPACES_ENDPOINT');
            const urlPattern = new RegExp(`${endpoint}/${bucketName}/(.+)`);
            const match = url.match(urlPattern);
            return match ? match[1] : null;
        }
        catch (error) {
            this.logger.error(`❌ [UploadService] Erro ao extrair chave do arquivo: ${error.message}`);
            return null;
        }
    }
    uploadFile(file_1) {
        return __awaiter(this, arguments, void 0, function* (file, folder = 'profile-pictures', workspaceId) {
            try {
                const bucketName = this.configService.get('DO_SPACES_BUCKET_NAME', 'supersquad');
                const fileExtension = file.originalname.split('.').pop();
                const uniqueFileName = `${(0, uuid_1.v4)()}.${fileExtension}`;
                const fileKey = workspaceId
                    ? `${folder}/${workspaceId}/${uniqueFileName}`
                    : `${folder}/${uniqueFileName}`;
                this.logger.log(`📤 [UploadService] Fazendo upload direto para: ${fileKey}`);
                const command = new client_s3_1.PutObjectCommand({
                    Bucket: bucketName,
                    Key: fileKey,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                    ACL: 'public-read',
                });
                yield this.s3Client.send(command);
                const publicUrl = `${this.configService.get('DO_SPACES_ENDPOINT')}/${bucketName}/${fileKey}`;
                this.logger.log(`✅ [UploadService] Upload direto concluído: ${fileKey}`);
                this.logger.log(`🌐 URL pública: ${publicUrl}`);
                return {
                    fileKey,
                    publicUrl,
                };
            }
            catch (error) {
                this.logger.error(`❌ [UploadService] Erro no upload direto: ${error.message}`);
                throw new Error(`Erro no upload direto: ${error.message}`);
            }
        });
    }
    uploadKnowledgeFile(file, workspaceId, vectorStorageId, fileName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const bucketName = this.configService.get('DO_SPACES_BUCKET_NAME', 'supersquad');
                const fileExtension = file.originalname.split('.').pop();
                const uniqueFileName = fileName
                    ? `${fileName}.${fileExtension}`
                    : `${(0, uuid_1.v4)()}.${fileExtension}`;
                const fileKey = `knowledge/${workspaceId}/${vectorStorageId}/${uniqueFileName}`;
                this.logger.log(`📚 [UploadService] Fazendo upload de arquivo de conhecimento: ${fileKey}`);
                const command = new client_s3_1.PutObjectCommand({
                    Bucket: bucketName,
                    Key: fileKey,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                    ACL: 'public-read',
                    Metadata: {
                        'workspace-id': workspaceId,
                        'vector-storage-id': vectorStorageId,
                        'original-name': file.originalname,
                        'file-size': file.size.toString(),
                    },
                });
                yield this.s3Client.send(command);
                const publicUrl = `${this.configService.get('DO_SPACES_ENDPOINT')}/${bucketName}/${fileKey}`;
                this.logger.log(`✅ [UploadService] Upload de conhecimento concluído: ${fileKey}`);
                this.logger.log(`🌐 URL pública: ${publicUrl}`);
                return {
                    fileKey,
                    publicUrl,
                };
            }
            catch (error) {
                this.logger.error(`❌ [UploadService] Erro no upload de conhecimento: ${error.message}`);
                throw new Error(`Erro no upload de conhecimento: ${error.message}`);
            }
        });
    }
    validateImageFile(file) {
        const allowedMimeTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
        ];
        const maxSize = 5 * 1024 * 1024;
        if (!allowedMimeTypes.includes(file.mimetype)) {
            this.logger.warn(`⚠️ [UploadService] Tipo de arquivo não permitido: ${file.mimetype}`);
            return false;
        }
        if (file.size > maxSize) {
            this.logger.warn(`⚠️ [UploadService] Arquivo muito grande: ${file.size} bytes`);
            return false;
        }
        return true;
    }
    validateKnowledgeFile(file) {
        const allowedMimeTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
            'text/markdown',
            'text/csv',
            'application/json',
        ];
        const maxSize = 50 * 1024 * 1024;
        if (!allowedMimeTypes.includes(file.mimetype)) {
            this.logger.warn(`⚠️ [UploadService] Tipo de arquivo de conhecimento não permitido: ${file.mimetype}`);
            return false;
        }
        if (file.size > maxSize) {
            this.logger.warn(`⚠️ [UploadService] Arquivo de conhecimento muito grande: ${file.size} bytes`);
            return false;
        }
        return true;
    }
    listWorkspaceFiles(workspaceId_1) {
        return __awaiter(this, arguments, void 0, function* (workspaceId, folder = 'knowledge') {
            try {
                const bucketName = this.configService.get('DO_SPACES_BUCKET_NAME', 'supersquad');
                this.logger.log(`📋 [UploadService] Listando arquivos do workspace: ${workspaceId}`);
                return [];
            }
            catch (error) {
                this.logger.error(`❌ [UploadService] Erro ao listar arquivos do workspace: ${error.message}`);
                throw new Error(`Erro ao listar arquivos do workspace: ${error.message}`);
            }
        });
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = UploadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadService);
//# sourceMappingURL=upload.service.js.map