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
exports.ProfileController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const link_dto_1 = require("./dto/link.dto");
const profile_dto_1 = require("./dto/profile.dto");
const public_profile_dto_1 = require("./dto/public-profile.dto");
const profile_service_1 = require("./profile.service");
let ProfileController = class ProfileController {
    constructor(profileService) {
        this.profileService = profileService;
    }
    createProfile(createProfileDto, req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🎯 [ProfileController] Criando novo perfil...');
            console.log('📝 Dados recebidos:', JSON.stringify(createProfileDto, null, 2));
            try {
                const profile = yield this.profileService.createProfile(createProfileDto, req.user.id);
                console.log('✅ [ProfileController] Perfil criado com sucesso:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao criar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao criar perfil: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
            }
        });
    }
    getAllProfiles() {
        return __awaiter(this, arguments, void 0, function* (page = 1, limit = 10, search) {
            console.log('🔍 [ProfileController] Buscando perfis...');
            console.log('📝 Parâmetros:', { page, limit, search });
            try {
                const result = yield this.profileService.getAllProfiles(page, limit, search);
                console.log('✅ [ProfileController] Perfis encontrados:', result.profiles.length);
                return result;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao buscar perfis:', error.message);
                throw new common_1.HttpException(`Erro ao buscar perfis: ${error.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    getMyProfile(req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('👤 [ProfileController] Buscando perfil do usuário...');
            console.log('🆔 User ID:', req.user.id);
            try {
                const profile = yield this.profileService.getProfileByUserId(req.user.id);
                console.log('✅ [ProfileController] Perfil encontrado:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao buscar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao buscar perfil: ${error.message}`, common_1.HttpStatus.NOT_FOUND);
            }
        });
    }
    getProfileById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [ProfileController] Buscando perfil por ID...');
            console.log('🆔 Profile ID:', id);
            try {
                const profile = yield this.profileService.getProfileById(id);
                console.log('✅ [ProfileController] Perfil encontrado:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao buscar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao buscar perfil: ${error.message}`, common_1.HttpStatus.NOT_FOUND);
            }
        });
    }
    updateMyProfile(updateProfileDto, req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 [ProfileController] Atualizando perfil...');
            console.log('📝 Dados recebidos:', JSON.stringify(updateProfileDto, null, 2));
            try {
                const profile = yield this.profileService.updateProfileByUserId(req.user.id, updateProfileDto);
                console.log('✅ [ProfileController] Perfil atualizado com sucesso:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao atualizar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao atualizar perfil: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
            }
        });
    }
    updateMyPublicProfile(updatePublicProfileDto, req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🌐 [ProfileController] Atualizando perfil público...');
            console.log('🆔 User ID:', req.user.id);
            console.log('📝 Dados recebidos (raw):', JSON.stringify(updatePublicProfileDto, null, 2));
            if (updatePublicProfileDto.links) {
                console.log('🔗 Links recebidos:');
                updatePublicProfileDto.links.forEach((link, index) => {
                    console.log(`  Link ${index}:`, JSON.stringify(link, null, 2));
                    console.log(`  Link ${index} tipo:`, typeof link);
                    console.log(`  Link ${index} chaves:`, Object.keys(link));
                    if (typeof link === 'object' && link !== null) {
                        console.log(`  Link ${index} propriedades:`, Object.getOwnPropertyNames(link));
                    }
                });
            }
            console.log('🧪 [ProfileController] Teste de validação:');
            console.log('  - updatePublicProfileDto é objeto?', typeof updatePublicProfileDto === 'object');
            console.log('  - updatePublicProfileDto tem links?', 'links' in updatePublicProfileDto);
            console.log('  - links é array?', Array.isArray(updatePublicProfileDto.links));
            if (updatePublicProfileDto.links &&
                Array.isArray(updatePublicProfileDto.links)) {
                console.log('  - primeiro link é objeto?', typeof updatePublicProfileDto.links[0] === 'object');
                if (updatePublicProfileDto.links[0]) {
                    console.log('  - primeiro link tem type?', 'type' in updatePublicProfileDto.links[0]);
                    console.log('  - primeiro link tem value?', 'value' in updatePublicProfileDto.links[0]);
                    console.log('  - primeiro link tem property?', 'property' in updatePublicProfileDto.links[0]);
                }
            }
            try {
                const profile = yield this.profileService.updatePublicProfileByUserId(req.user.id, updatePublicProfileDto);
                console.log('✅ [ProfileController] Perfil público atualizado com sucesso:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao atualizar perfil público:', error.message);
                console.error('❌ [ProfileController] Stack trace:', error.stack);
                if (error.message && error.message.includes('property')) {
                    console.error('❌ [ProfileController] Erro de validação detectado');
                    throw new common_1.HttpException({
                        message: 'Estrutura de dados inválida',
                        error: 'Bad Request',
                        statusCode: 400,
                        details: error.message,
                    }, common_1.HttpStatus.BAD_REQUEST);
                }
                throw new common_1.HttpException({
                    message: `Erro ao atualizar perfil público: ${error.message}`,
                    error: 'Bad Request',
                    statusCode: 400,
                }, common_1.HttpStatus.BAD_REQUEST);
            }
        });
    }
    updateMyProfilePicture(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📸 [ProfileController] Atualizando foto de perfil...');
            console.log('🖼️ Nova URL:', body.profilePictureUrl);
            try {
                const profile = yield this.profileService.updateProfilePictureByUserId(req.user.id, body.profilePictureUrl);
                console.log('✅ [ProfileController] Foto de perfil atualizada com sucesso:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao atualizar foto de perfil:', error.message);
                throw new common_1.HttpException(`Erro ao atualizar foto de perfil: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
            }
        });
    }
    updateMySelectedWorkspace(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🏢 [ProfileController] Atualizando workspace selecionado...');
            console.log('🏢 Workspace ID:', body.workspaceId);
            try {
                const profile = yield this.profileService.updateSelectedWorkspaceByUserId(req.user.id, body.workspaceId);
                console.log('✅ [ProfileController] Workspace selecionado atualizado com sucesso:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao atualizar workspace selecionado:', error.message);
                throw new common_1.HttpException(`Erro ao atualizar workspace selecionado: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
            }
        });
    }
    updateProfile(id, updateProfileDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 [ProfileController] Atualizando perfil por ID...');
            console.log('🆔 Profile ID:', id);
            console.log('📝 Dados recebidos:', JSON.stringify(updateProfileDto, null, 2));
            try {
                const profile = yield this.profileService.updateProfile(id, updateProfileDto);
                console.log('✅ [ProfileController] Perfil atualizado com sucesso:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao atualizar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao atualizar perfil: ${error.message}`, common_1.HttpStatus.BAD_REQUEST);
            }
        });
    }
    deleteMyProfile(req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ [ProfileController] Deletando perfil do usuário...');
            console.log('🆔 User ID:', req.user.id);
            try {
                yield this.profileService.deleteProfileByUserId(req.user.id);
                console.log('✅ [ProfileController] Perfil deletado com sucesso');
                return { message: 'Perfil deletado com sucesso' };
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao deletar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao deletar perfil: ${error.message}`, common_1.HttpStatus.NOT_FOUND);
            }
        });
    }
    deleteProfile(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ [ProfileController] Deletando perfil por ID...');
            console.log('🆔 Profile ID:', id);
            try {
                yield this.profileService.deleteProfile(id);
                console.log('✅ [ProfileController] Perfil deletado com sucesso');
                return { message: 'Perfil deletado com sucesso' };
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao deletar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao deletar perfil: ${error.message}`, common_1.HttpStatus.NOT_FOUND);
            }
        });
    }
    getProfileByUsername(username) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [ProfileController] Buscando perfil por username...');
            console.log('👤 Username:', username);
            try {
                const profile = yield this.profileService.getProfileByUsername(username);
                console.log('✅ [ProfileController] Perfil encontrado:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao buscar perfil:', error.message);
                throw new common_1.HttpException(`Erro ao buscar perfil: ${error.message}`, common_1.HttpStatus.NOT_FOUND);
            }
        });
    }
    getMyProfileStats(req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📊 [ProfileController] Buscando estatísticas do perfil...');
            console.log('🆔 User ID:', req.user.id);
            try {
                const stats = yield this.profileService.getProfileStatsByUserId(req.user.id);
                console.log('✅ [ProfileController] Estatísticas encontradas');
                return stats;
            }
            catch (error) {
                console.error('❌ [ProfileController] Erro ao buscar estatísticas:', error.message);
                throw new common_1.HttpException(`Erro ao buscar estatísticas: ${error.message}`, common_1.HttpStatus.NOT_FOUND);
            }
        });
    }
    createLink(req, createLinkDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileController] Criando link...');
            return this.profileService.createLinkByUserId(req.user.id, createLinkDto);
        });
    }
    getLinks(req) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileController] Buscando links...');
            return this.profileService.getLinksByUserId(req.user.id);
        });
    }
    updateLink(id, updateLinkDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileController] Atualizando link...');
            return this.profileService.updateLinkById(id, updateLinkDto);
        });
    }
    deleteLink(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileController] Deletando link...');
            return this.profileService.deleteLinkById(id);
        });
    }
};
exports.ProfileController = ProfileController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Criar novo perfil',
        description: 'Cria um novo perfil para o usuário autenticado',
    }),
    (0, swagger_1.ApiBody)({
        type: profile_dto_1.CreateProfileDto,
        description: 'Dados do perfil a ser criado',
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Perfil criado com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dados inválidos ou perfil já existe',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Não autorizado',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [profile_dto_1.CreateProfileDto, Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "createProfile", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Listar todos os perfis',
        description: 'Retorna uma lista paginada de perfis com opção de busca',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'page',
        required: false,
        description: 'Número da página',
        type: Number,
        example: 1,
    }),
    (0, swagger_1.ApiQuery)({
        name: 'limit',
        required: false,
        description: 'Número de itens por página',
        type: Number,
        example: 10,
    }),
    (0, swagger_1.ApiQuery)({
        name: 'search',
        required: false,
        description: 'Termo de busca',
        type: String,
        example: 'João',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de perfis retornada com sucesso',
        schema: {
            type: 'object',
            properties: {
                profiles: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/ProfileResponseDto' },
                },
                total: { type: 'number' },
                page: { type: 'number' },
                limit: { type: 'number' },
            },
        },
    }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getAllProfiles", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({
        summary: 'Obter perfil do usuário autenticado',
        description: 'Retorna o perfil completo do usuário logado',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil retornado com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Não autorizado',
    }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getMyProfile", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Obter perfil por ID',
        description: 'Retorna um perfil específico pelo ID',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID do perfil',
        example: 'user-123',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil retornado com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getProfileById", null);
__decorate([
    (0, common_1.Put)('me'),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualizar perfil do usuário autenticado',
        description: 'Atualiza o perfil do usuário logado',
    }),
    (0, swagger_1.ApiBody)({
        type: profile_dto_1.UpdateProfileDto,
        description: 'Dados do perfil a serem atualizados',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil atualizado com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dados inválidos',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [profile_dto_1.UpdateProfileDto, Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateMyProfile", null);
__decorate([
    (0, common_1.Put)('me/public'),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualizar perfil público do usuário autenticado',
        description: 'Atualiza os dados públicos do perfil (canais, tribos, projetos, interesses)',
    }),
    (0, swagger_1.ApiBody)({
        type: public_profile_dto_1.UpdatePublicProfileDto,
        description: 'Dados públicos do perfil a serem atualizados',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil público atualizado com sucesso',
        type: public_profile_dto_1.PublicProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dados inválidos',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [public_profile_dto_1.UpdatePublicProfileDto, Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateMyPublicProfile", null);
__decorate([
    (0, common_1.Put)('me/picture'),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualizar foto de perfil',
        description: 'Atualiza apenas a foto de perfil do usuário logado',
    }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                profilePictureUrl: {
                    type: 'string',
                    description: 'URL da nova foto de perfil',
                    example: 'https://example.com/photo.jpg',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Foto de perfil atualizada com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'URL inválida',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateMyProfilePicture", null);
__decorate([
    (0, common_1.Put)('me/selected-workspace'),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualizar workspace selecionado',
        description: 'Atualiza o workspace selecionado do usuário logado',
    }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                workspaceId: {
                    type: 'string',
                    description: 'ID do workspace a ser selecionado',
                    example: 'workspace-123',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Workspace selecionado atualizado com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'ID do workspace inválido',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil ou workspace não encontrado',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateMySelectedWorkspace", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Atualizar perfil por ID',
        description: 'Atualiza um perfil específico pelo ID (apenas admin)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID do perfil',
        example: 'user-123',
    }),
    (0, swagger_1.ApiBody)({
        type: profile_dto_1.UpdateProfileDto,
        description: 'Dados do perfil a serem atualizados',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil atualizado com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dados inválidos',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, profile_dto_1.UpdateProfileDto]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Delete)('me'),
    (0, swagger_1.ApiOperation)({
        summary: 'Deletar perfil do usuário autenticado',
        description: 'Remove o perfil do usuário logado',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil deletado com sucesso',
        schema: {
            type: 'object',
            properties: {
                message: {
                    type: 'string',
                    example: 'Perfil deletado com sucesso',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "deleteMyProfile", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Deletar perfil por ID',
        description: 'Remove um perfil específico pelo ID (apenas admin)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID do perfil',
        example: 'user-123',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil deletado com sucesso',
        schema: {
            type: 'object',
            properties: {
                message: {
                    type: 'string',
                    example: 'Perfil deletado com sucesso',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "deleteProfile", null);
__decorate([
    (0, common_1.Get)('username/:username'),
    (0, swagger_1.ApiOperation)({
        summary: 'Obter perfil por username',
        description: 'Retorna um perfil específico pelo username',
    }),
    (0, swagger_1.ApiParam)({
        name: 'username',
        description: 'Username do perfil',
        example: 'joao-silva',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil retornado com sucesso',
        type: profile_dto_1.ProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Param)('username')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getProfileByUsername", null);
__decorate([
    (0, common_1.Get)('me/stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Obter estatísticas do perfil',
        description: 'Retorna estatísticas do perfil do usuário logado',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Estatísticas retornadas com sucesso',
        type: profile_dto_1.ProfileStatsDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getMyProfileStats", null);
__decorate([
    (0, common_1.Post)('me/links'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Criar link para o perfil do usuário' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Link criado com sucesso',
        type: link_dto_1.LinkResponseDto,
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, link_dto_1.CreateLinkDto]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "createLink", null);
__decorate([
    (0, common_1.Get)('me/links'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Buscar links do perfil do usuário' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Links encontrados',
        type: [link_dto_1.LinkResponseDto],
    }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getLinks", null);
__decorate([
    (0, common_1.Put)('me/links/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar link do perfil do usuário' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Link atualizado com sucesso',
        type: link_dto_1.LinkResponseDto,
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, link_dto_1.UpdateLinkDto]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateLink", null);
__decorate([
    (0, common_1.Delete)('me/links/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Deletar link do perfil do usuário' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Link deletado com sucesso' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "deleteLink", null);
exports.ProfileController = ProfileController = __decorate([
    (0, swagger_1.ApiTags)('profile'),
    (0, common_1.Controller)('profile'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    __metadata("design:paramtypes", [profile_service_1.ProfileService])
], ProfileController);
//# sourceMappingURL=profile.controller.js.map