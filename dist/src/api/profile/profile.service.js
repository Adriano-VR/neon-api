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
exports.ProfileService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const upload_service_1 = require("../../common/services/upload.service");
const client_1 = require("@prisma/client");
let ProfileService = class ProfileService {
    constructor(prisma, uploadService) {
        this.prisma = prisma;
        this.uploadService = uploadService;
    }
    createProfile(createProfileDto, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🚀 [ProfileService] Iniciando criação do perfil...');
            console.log('📝 Dados:', JSON.stringify(createProfileDto, null, 2));
            console.log('🆔 User ID:', userId);
            try {
                const existingProfile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (existingProfile) {
                    console.log('⚠️ [ProfileService] Perfil já existe para este usuário');
                    throw new common_1.BadRequestException('Perfil já existe para este usuário');
                }
                const username = yield this.generateUniqueUsername(createProfileDto.name);
                const profile = yield this.prisma.profile.create({
                    data: {
                        id: userId,
                        name: createProfileDto.name,
                        email: createProfileDto.email,
                        username,
                        role: createProfileDto.role || client_1.Role.VIEWER,
                        profilePicture: createProfileDto.profilePicture,
                        displayName: createProfileDto.displayName,
                        gender: createProfileDto.gender,
                        birthDate: createProfileDto.birthDate
                            ? new Date(createProfileDto.birthDate)
                            : null,
                        cpf: createProfileDto.cpf,
                        whatsapp: createProfileDto.whatsapp,
                        bio: createProfileDto.bio,
                        settings: createProfileDto.settings,
                    },
                });
                console.log('✅ [ProfileService] Perfil criado com sucesso:', profile.id);
                return yield this.mapToResponseDto(profile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao criar perfil:', error.message);
                throw error;
            }
        });
    }
    getAllProfiles() {
        return __awaiter(this, arguments, void 0, function* (page = 1, limit = 10, search) {
            console.log('🔍 [ProfileService] Buscando todos os perfis...');
            console.log('📊 Parâmetros:', { page, limit, search });
            try {
                const skip = (page - 1) * limit;
                const where = search
                    ? {
                        OR: [
                            { name: { contains: search, mode: 'insensitive' } },
                            { email: { contains: search, mode: 'insensitive' } },
                            { displayName: { contains: search, mode: 'insensitive' } },
                            { username: { contains: search, mode: 'insensitive' } },
                        ],
                        deletedAt: null,
                    }
                    : { deletedAt: null };
                const [profiles, total] = yield Promise.all([
                    this.prisma.profile.findMany({
                        where,
                        skip,
                        take: limit,
                        orderBy: { createdAt: 'desc' },
                    }),
                    this.prisma.profile.count({ where }),
                ]);
                console.log('✅ [ProfileService] Perfis encontrados:', total);
                const profilesWithLinks = yield Promise.all(profiles.map((profile) => this.mapToResponseDto(profile)));
                return {
                    profiles: profilesWithLinks,
                    total,
                    page,
                    limit,
                };
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao buscar perfis:', error.message);
                throw error;
            }
        });
    }
    getProfileByUserId(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('👤 [ProfileService] Buscando perfil por User ID...');
            console.log('🆔 User ID:', userId);
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                console.log('✅ [ProfileService] Perfil encontrado:', profile.id);
                return yield this.mapToResponseDto(profile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao buscar perfil:', error.message);
                throw error;
            }
        });
    }
    getProfileById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [ProfileService] Buscando perfil por ID...');
            console.log('🆔 Profile ID:', id);
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                console.log('✅ [ProfileService] Perfil encontrado:', profile.id);
                return yield this.mapToResponseDto(profile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao buscar perfil:', error.message);
                throw error;
            }
        });
    }
    getProfileByUsername(username) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [ProfileService] Buscando perfil por username...');
            console.log('👤 Username:', username);
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { username },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                console.log('✅ [ProfileService] Perfil encontrado:', profile.id);
                return yield this.mapToPublicProfileResponseDto(profile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao buscar perfil:', error.message);
                throw error;
            }
        });
    }
    updateProfileByUserId(userId, updateProfileDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 [ProfileService] Atualizando perfil por User ID...');
            console.log('🆔 User ID:', userId);
            console.log('📝 Dados:', JSON.stringify(updateProfileDto, null, 2));
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                let username = profile.username;
                if (updateProfileDto.name && updateProfileDto.name !== profile.name) {
                    username = yield this.generateUniqueUsername(updateProfileDto.name, userId);
                }
                const updatedProfile = yield this.prisma.profile.update({
                    where: { id: userId },
                    data: {
                        name: updateProfileDto.name,
                        email: updateProfileDto.email,
                        username,
                        role: updateProfileDto.role,
                        profilePicture: updateProfileDto.profilePicture,
                        displayName: updateProfileDto.displayName,
                        gender: updateProfileDto.gender,
                        birthDate: updateProfileDto.birthDate
                            ? new Date(updateProfileDto.birthDate)
                            : null,
                        cpf: updateProfileDto.cpf,
                        whatsapp: updateProfileDto.whatsapp,
                        bio: updateProfileDto.bio,
                        settings: updateProfileDto.settings,
                        completedOnboarding: updateProfileDto.completedOnboarding,
                    },
                });
                console.log('✅ [ProfileService] Perfil atualizado com sucesso:', updatedProfile.id);
                return yield this.mapToResponseDto(updatedProfile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao atualizar perfil:', error.message);
                throw error;
            }
        });
    }
    updatePublicProfileByUserId(userId, updatePublicProfileDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🌐 [ProfileService] Atualizando perfil público por User ID...');
            console.log('🆔 User ID:', userId);
            console.log('📝 Dados:', JSON.stringify(updatePublicProfileDto, null, 2));
            if (updatePublicProfileDto.links) {
                console.log('🔗 [ProfileService] Links recebidos:');
                updatePublicProfileDto.links.forEach((link, index) => {
                    console.log(`  Link ${index}:`, JSON.stringify(link, null, 2));
                    console.log(`  Link ${index} tipo:`, typeof link);
                    console.log(`  Link ${index} chaves:`, Object.keys(link));
                    if (typeof link === 'object' && link !== null) {
                        console.log(`  Link ${index} propriedades:`, Object.getOwnPropertyNames(link));
                    }
                });
            }
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                if (updatePublicProfileDto.links) {
                }
                const currentSettings = profile.settings || {};
                const updatedSettings = Object.assign(Object.assign({}, currentSettings), { tribes: updatePublicProfileDto.tribes || currentSettings.tribes || [], projects: updatePublicProfileDto.projects || currentSettings.projects || [], interests: updatePublicProfileDto.interests || currentSettings.interests || [] });
                console.log('⚙️ [ProfileService] Settings atualizados:', JSON.stringify(updatedSettings, null, 2));
                const updatedProfile = yield this.prisma.profile.update({
                    where: { id: userId },
                    data: { settings: updatedSettings },
                });
                console.log('✅ [ProfileService] Perfil público atualizado com sucesso:', updatedProfile.id);
                return yield this.mapToPublicProfileResponseDto(updatedProfile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao atualizar perfil público:', error.message);
                throw error;
            }
        });
    }
    updateProfile(id, updateProfileDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔄 [ProfileService] Atualizando perfil por ID...');
            console.log('🆔 Profile ID:', id);
            console.log('📝 Dados:', JSON.stringify(updateProfileDto, null, 2));
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                let username = profile.username;
                if (updateProfileDto.name && updateProfileDto.name !== profile.name) {
                    username = yield this.generateUniqueUsername(updateProfileDto.name, id);
                }
                const updatedProfile = yield this.prisma.profile.update({
                    where: { id },
                    data: {
                        name: updateProfileDto.name,
                        email: updateProfileDto.email,
                        username,
                        role: updateProfileDto.role,
                        profilePicture: updateProfileDto.profilePicture,
                        displayName: updateProfileDto.displayName,
                        gender: updateProfileDto.gender,
                        birthDate: updateProfileDto.birthDate
                            ? new Date(updateProfileDto.birthDate)
                            : null,
                        cpf: updateProfileDto.cpf,
                        whatsapp: updateProfileDto.whatsapp,
                        bio: updateProfileDto.bio,
                        settings: updateProfileDto.settings,
                        completedOnboarding: updateProfileDto.completedOnboarding,
                    },
                });
                console.log('✅ [ProfileService] Perfil atualizado com sucesso:', updatedProfile.id);
                return yield this.mapToResponseDto(updatedProfile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao atualizar perfil:', error.message);
                throw error;
            }
        });
    }
    deleteProfileByUserId(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ [ProfileService] Deletando perfil por User ID...');
            console.log('🆔 User ID:', userId);
            try {
                yield this.prisma.profile.delete({
                    where: { id: userId },
                });
                console.log('✅ [ProfileService] Perfil deletado com sucesso');
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao deletar perfil:', error.message);
                throw error;
            }
        });
    }
    deleteProfile(id) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ [ProfileService] Deletando perfil por ID...');
            console.log('🆔 Profile ID:', id);
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                yield this.prisma.profile.update({
                    where: { id },
                    data: { deletedAt: new Date() },
                });
                console.log('✅ [ProfileService] Perfil deletado com sucesso');
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao deletar perfil:', error.message);
                throw error;
            }
        });
    }
    getProfileStatsByUserId(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📊 [ProfileService] Buscando estatísticas do perfil por User ID...');
            console.log('🆔 User ID:', userId);
            try {
                const stats = {};
                console.log('✅ [ProfileService] Estatísticas obtidas com sucesso');
                return stats;
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao buscar estatísticas:', error.message);
                throw error;
            }
        });
    }
    getProfileStats(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📊 [ProfileService] Calculando estatísticas do perfil...');
            console.log('🆔 Profile ID:', profileId);
            try {
                const stats = {
                    savedContents: 0,
                    communityConnections: 0,
                    projects: 0,
                    groups: 0,
                    links: 0,
                };
                console.log('✅ [ProfileService] Estatísticas calculadas:', stats);
                return stats;
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao calcular estatísticas:', error.message);
                throw error;
            }
        });
    }
    updateProfilePictureByUserId(userId, profilePictureUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📸 [ProfileService] Atualizando foto de perfil por User ID...');
            console.log('🆔 User ID:', userId);
            console.log('🖼️ Nova URL:', profilePictureUrl);
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                if (profile.profilePicture) {
                    yield this.deleteOldProfilePicture(profile.profilePicture);
                }
                const updatedProfile = yield this.prisma.profile.update({
                    where: { id: userId },
                    data: { profilePicture: profilePictureUrl },
                });
                console.log('✅ [ProfileService] Foto de perfil atualizada com sucesso:', updatedProfile.id);
                return yield this.mapToResponseDto(updatedProfile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao atualizar foto de perfil:', error.message);
                throw error;
            }
        });
    }
    updateSelectedWorkspaceByUserId(userId, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🏢 [ProfileService] Atualizando workspace selecionado por User ID...');
            console.log('🆔 User ID:', userId);
            console.log('🏢 Workspace ID:', workspaceId);
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                const workspace = yield this.prisma.workspace.findUnique({
                    where: { id: workspaceId },
                });
                if (!workspace) {
                    console.log('❌ [ProfileService] Workspace não encontrado');
                    throw new common_1.NotFoundException('Workspace não encontrado');
                }
                const updatedProfile = yield this.prisma.profile.update({
                    where: { id: userId },
                    data: { workspaceSelectedId: workspaceId },
                });
                console.log('✅ [ProfileService] Workspace selecionado atualizado com sucesso:', updatedProfile.id, '-> Workspace:', workspaceId);
                const verificationProfile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                    select: { id: true, workspaceSelectedId: true },
                });
                console.log('🔍 [ProfileService] Verificação - Profile após atualização:', verificationProfile);
                return yield this.mapToResponseDto(updatedProfile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao atualizar workspace selecionado:', error.message);
                throw error;
            }
        });
    }
    updateProfilePicture(id, profilePictureUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📸 [ProfileService] Atualizando foto de perfil por ID...');
            console.log('🆔 Profile ID:', id);
            console.log('🖼️ Nova URL:', profilePictureUrl);
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                if (profile.profilePicture) {
                    yield this.deleteOldProfilePicture(profile.profilePicture);
                }
                const updatedProfile = yield this.prisma.profile.update({
                    where: { id },
                    data: { profilePicture: profilePictureUrl },
                });
                console.log('✅ [ProfileService] Foto de perfil atualizada com sucesso:', updatedProfile.id);
                return yield this.mapToResponseDto(updatedProfile);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao atualizar foto de perfil:', error.message);
                throw error;
            }
        });
    }
    createLinkByUserId(userId, createLinkDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileService] Criando link por User ID...');
            console.log('🆔 User ID:', userId);
            console.log('📝 Dados:', JSON.stringify(createLinkDto, null, 2));
            try {
                const profile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                });
                if (!profile) {
                    console.log('❌ [ProfileService] Perfil não encontrado');
                    throw new common_1.NotFoundException('Perfil não encontrado');
                }
                throw new Error('Link functionality removed from schema');
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao criar link:', error.message);
                throw error;
            }
        });
    }
    getLinksByUserId(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileService] Buscando links por User ID...');
            console.log('🆔 User ID:', userId);
            try {
                throw new Error('Link functionality removed from schema');
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao buscar links:', error.message);
                throw error;
            }
        });
    }
    updateLinkById(linkId, updateLinkDto) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileService] Atualizando link por ID...');
            console.log('🆔 Link ID:', linkId);
            console.log('📝 Dados:', JSON.stringify(updateLinkDto, null, 2));
            try {
                throw new Error('Link functionality removed from schema');
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao atualizar link:', error.message);
                throw error;
            }
        });
    }
    deleteLinkById(linkId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [ProfileService] Deletando link por ID...');
            console.log('🆔 Link ID:', linkId);
            try {
                console.log('✅ [ProfileService] Link deletado com sucesso:', linkId);
            }
            catch (error) {
                console.error('❌ [ProfileService] Erro ao deletar link:', error.message);
                throw error;
            }
        });
    }
    mapToResponseDto(profile) {
        return __awaiter(this, void 0, void 0, function* () {
            const settings = profile.settings || {};
            return {
                id: profile.id,
                name: profile.name,
                email: profile.email,
                username: profile.username,
                role: profile.role,
                profilePicture: profile.profilePicture,
                displayName: profile.displayName,
                gender: profile.gender,
                birthDate: profile.birthDate,
                cpf: profile.cpf,
                whatsapp: profile.whatsapp,
                bio: profile.bio,
                emailConfirmed: profile.emailConfirmed,
                jobTitle: profile.jobTitle,
                workspaceSelectedId: profile.workspaceSelectedId,
                settings: Object.assign(Object.assign({}, settings), { links: [] }),
                completedOnboarding: profile.completedOnboarding,
                createdAt: profile.createdAt,
                updatedAt: profile.updatedAt,
            };
        });
    }
    mapToPublicProfileResponseDto(profile) {
        return __awaiter(this, void 0, void 0, function* () {
            const settings = profile.settings || {};
            return {
                id: profile.id,
                name: profile.name,
                displayName: profile.displayName,
                username: profile.username,
                email: profile.email,
                profilePicture: profile.profilePicture,
                bio: profile.bio,
                jobTitle: profile.jobTitle,
                links: [],
                tribes: settings.tribes || [],
                projects: settings.projects || [],
                interests: settings.interests || [],
                createdAt: profile.createdAt,
                updatedAt: profile.updatedAt,
            };
        });
    }
    deleteOldProfilePicture(profilePictureUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!profilePictureUrl)
                return;
            try {
                console.log('🗑️ [ProfileService] Deletando foto antiga:', profilePictureUrl);
                yield this.uploadService.deleteFile(profilePictureUrl);
                console.log('✅ [ProfileService] Foto antiga deletada com sucesso');
            }
            catch (error) {
                console.error('⚠️ [ProfileService] Erro ao deletar foto antiga:', error.message);
            }
        });
    }
    mapToLinkResponseDto(link) {
        return {
            id: link.id,
            type: link.type,
            value: link.value,
            isActive: link.isActive,
            profileId: link.profileId,
            createdAt: link.createdAt,
            updatedAt: link.updatedAt,
        };
    }
    generateUniqueUsername(name, excludeId) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔤 [ProfileService] Gerando username único...');
            console.log('📝 Nome:', name);
            const normalizeText = (text) => {
                return text
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase()
                    .trim()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9-]/g, '')
                    .replace(/-+/g, '-')
                    .replace(/^-|-$/g, '');
            };
            const baseUsername = normalizeText(name);
            let username = baseUsername;
            let counter = 1;
            while (true) {
                const where = { username };
                if (excludeId) {
                    where.NOT = { id: excludeId };
                }
                const existingProfile = yield this.prisma.profile.findFirst({
                    where,
                });
                if (!existingProfile) {
                    console.log('✅ [ProfileService] Username único gerado:', username);
                    return username;
                }
                username = `${baseUsername}-${counter}`;
                counter++;
            }
        });
    }
};
exports.ProfileService = ProfileService;
exports.ProfileService = ProfileService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        upload_service_1.UploadService])
], ProfileService);
//# sourceMappingURL=profile.service.js.map