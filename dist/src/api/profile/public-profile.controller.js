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
exports.PublicProfileController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const public_profile_dto_1 = require("./dto/public-profile.dto");
const profile_service_1 = require("./profile.service");
let PublicProfileController = class PublicProfileController {
    constructor(profileService) {
        this.profileService = profileService;
    }
    getProfileBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [PublicProfileController] Buscando perfil público por slug:', slug);
            try {
                const profile = yield this.profileService.getProfileByUsername(slug);
                console.log('✅ [PublicProfileController] Perfil público encontrado:', profile.id);
                return profile;
            }
            catch (error) {
                console.error('❌ [PublicProfileController] Erro ao buscar perfil público por slug:', error.message);
                throw new common_1.HttpException(`Erro ao buscar perfil: ${error.message}`, common_1.HttpStatus.NOT_FOUND);
            }
        });
    }
};
exports.PublicProfileController = PublicProfileController;
__decorate([
    (0, common_1.Get)('search/:slug'),
    (0, swagger_1.ApiOperation)({
        summary: 'Buscar perfil público por slug',
        description: 'Retorna um perfil específico por slug (endpoint público)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'slug',
        description: 'Slug do perfil',
        example: 'joao-silva',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Perfil encontrado com sucesso',
        type: public_profile_dto_1.PublicProfileResponseDto,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Perfil não encontrado',
    }),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicProfileController.prototype, "getProfileBySlug", null);
exports.PublicProfileController = PublicProfileController = __decorate([
    (0, swagger_1.ApiTags)('public-profile'),
    (0, common_1.Controller)('profile/public'),
    __metadata("design:paramtypes", [profile_service_1.ProfileService])
], PublicProfileController);
//# sourceMappingURL=public-profile.controller.js.map