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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileStatsDto = exports.ProfileResponseDto = exports.UpdateProfileDto = exports.CreateProfileDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
class CreateProfileDto {
}
exports.CreateProfileDto = CreateProfileDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Nome completo do usuário',
        example: 'João Silva',
        minLength: 2,
        maxLength: 100,
    }),
    (0, class_validator_1.IsString)({ message: 'Nome é obrigatório' }),
    (0, class_validator_1.MinLength)(2, { message: 'Nome deve ter pelo menos 2 caracteres' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Nome deve ter no máximo 100 caracteres' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Email do usuário',
        example: 'joao@example.com',
    }),
    (0, class_validator_1.IsEmail)({}, { message: 'Email deve ser válido' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Papel do usuário no sistema',
        enum: client_1.Role,
        example: client_1.Role.VIEWER,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.Role, { message: 'Role deve ser válida' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'URL da foto de perfil',
        example: 'https://example.com/photo.jpg',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'URL da foto de perfil deve ser uma string' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "profilePicture", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nome de exibição (apelido)',
        example: 'João',
        maxLength: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Nome de exibição deve ser uma string' }),
    (0, class_validator_1.MaxLength)(100, {
        message: 'Nome de exibição deve ter no máximo 100 caracteres',
    }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "displayName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Gênero do usuário',
        example: 'masculino',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Gênero deve ser uma string' }),
    (0, class_validator_1.MaxLength)(50, { message: 'Gênero deve ter no máximo 50 caracteres' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "gender", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Data de nascimento',
        example: '1990-01-01',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'Data de nascimento deve ser uma data válida' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "birthDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'CPF do usuário',
        example: '123.456.789-00',
        pattern: '^\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}$',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'CPF deve ser uma string' }),
    (0, class_validator_1.Matches)(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
        message: 'CPF deve estar no formato XXX.XXX.XXX-XX',
    }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "cpf", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Número do WhatsApp',
        example: '+5511999999999',
        pattern: '^\\+?[1-9]\\d{1,14}$',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'WhatsApp deve ser uma string' }),
    (0, class_validator_1.Matches)(/^\+?[1-9]\d{1,14}$/, {
        message: 'WhatsApp deve ser um número válido',
    }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "whatsapp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Biografia do usuário',
        example: 'Desenvolvedor apaixonado por tecnologia',
        maxLength: 500,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Bio deve ser uma string' }),
    (0, class_validator_1.MaxLength)(500, { message: 'Bio deve ter no máximo 500 caracteres' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "bio", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Cargo/profissão',
        example: 'Desenvolvedor Full Stack',
        maxLength: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Cargo deve ser uma string' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Cargo deve ter no máximo 100 caracteres' }),
    __metadata("design:type", String)
], CreateProfileDto.prototype, "jobTitle", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Configurações personalizadas do usuário',
        example: { theme: 'dark', notifications: true },
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)({ message: 'Configurações devem ser um objeto' }),
    __metadata("design:type", Object)
], CreateProfileDto.prototype, "settings", void 0);
class UpdateProfileDto {
}
exports.UpdateProfileDto = UpdateProfileDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nome completo do usuário',
        example: 'João Silva',
        minLength: 2,
        maxLength: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Nome deve ser uma string' }),
    (0, class_validator_1.MinLength)(2, { message: 'Nome deve ter pelo menos 2 caracteres' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Nome deve ter no máximo 100 caracteres' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Email do usuário',
        example: 'joao@example.com',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)({}, { message: 'Email deve ser válido' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Papel do usuário no sistema',
        enum: client_1.Role,
        example: client_1.Role.VIEWER,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.Role, { message: 'Role deve ser válida' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'URL da foto de perfil',
        example: 'https://example.com/photo.jpg',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'URL da foto de perfil deve ser uma string' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "profilePicture", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nome de exibição (apelido)',
        example: 'João',
        maxLength: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Nome de exibição deve ser uma string' }),
    (0, class_validator_1.MaxLength)(100, {
        message: 'Nome de exibição deve ter no máximo 100 caracteres',
    }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "displayName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Gênero do usuário',
        example: 'masculino',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Gênero deve ser uma string' }),
    (0, class_validator_1.MaxLength)(50, { message: 'Gênero deve ter no máximo 50 caracteres' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "gender", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Data de nascimento',
        example: '1990-01-01',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'Data de nascimento deve ser uma data válida' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "birthDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'CPF do usuário',
        example: '123.456.789-00',
        pattern: '^\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}$',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'CPF deve ser uma string' }),
    (0, class_validator_1.Matches)(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
        message: 'CPF deve estar no formato XXX.XXX.XXX-XX',
    }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "cpf", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Número do WhatsApp',
        example: '+5511999999999',
        pattern: '^\\+?[1-9]\\d{1,14}$',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'WhatsApp deve ser uma string' }),
    (0, class_validator_1.Matches)(/^\+?[1-9]\d{1,14}$/, {
        message: 'WhatsApp deve ser um número válido',
    }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "whatsapp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Biografia do usuário',
        example: 'Desenvolvedor apaixonado por tecnologia',
        maxLength: 500,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Bio deve ser uma string' }),
    (0, class_validator_1.MaxLength)(500, { message: 'Bio deve ter no máximo 500 caracteres' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "bio", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Cargo/profissão',
        example: 'Desenvolvedor Full Stack',
        maxLength: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Cargo deve ser uma string' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Cargo deve ter no máximo 100 caracteres' }),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "jobTitle", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Configurações personalizadas do usuário',
        example: { theme: 'dark', notifications: true },
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)({ message: 'Configurações devem ser um objeto' }),
    __metadata("design:type", Object)
], UpdateProfileDto.prototype, "settings", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Indica se o onboarding foi completado',
        example: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)({ message: 'Onboarding completado deve ser um booleano' }),
    __metadata("design:type", Boolean)
], UpdateProfileDto.prototype, "completedOnboarding", void 0);
class ProfileResponseDto {
}
exports.ProfileResponseDto = ProfileResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID único do perfil',
        example: 'user-123',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Nome completo do usuário',
        example: 'João Silva',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Email do usuário',
        example: 'joao@example.com',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Slug único do perfil',
        example: 'joao-silva',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Papel do usuário no sistema',
        enum: client_1.Role,
        example: client_1.Role.VIEWER,
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'URL da foto de perfil',
        example: 'https://example.com/photo.jpg',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "profilePicture", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nome de exibição (apelido)',
        example: 'João',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "displayName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Gênero do usuário',
        example: 'masculino',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "gender", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Data de nascimento',
        example: '1990-01-01T00:00:00.000Z',
    }),
    __metadata("design:type", Date)
], ProfileResponseDto.prototype, "birthDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'CPF do usuário',
        example: '123.456.789-00',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "cpf", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Número do WhatsApp',
        example: '+5511999999999',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "whatsapp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Biografia do usuário',
        example: 'Desenvolvedor apaixonado por tecnologia',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "bio", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Indica se o email foi confirmado',
        example: false,
    }),
    __metadata("design:type", Boolean)
], ProfileResponseDto.prototype, "emailConfirmed", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Cargo/profissão',
        example: 'Desenvolvedor Full Stack',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "jobTitle", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'ID do workspace selecionado pelo usuário',
        example: 'workspace-123',
    }),
    __metadata("design:type", String)
], ProfileResponseDto.prototype, "workspaceSelectedId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Configurações personalizadas do usuário',
        example: { theme: 'dark', notifications: true },
    }),
    __metadata("design:type", Object)
], ProfileResponseDto.prototype, "settings", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Indica se o onboarding foi completado',
        example: false,
    }),
    __metadata("design:type", Boolean)
], ProfileResponseDto.prototype, "completedOnboarding", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Data de criação do perfil',
        example: '2024-01-01T00:00:00.000Z',
    }),
    __metadata("design:type", Date)
], ProfileResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Data da última atualização',
        example: '2024-01-01T00:00:00.000Z',
    }),
    __metadata("design:type", Date)
], ProfileResponseDto.prototype, "updatedAt", void 0);
class ProfileStatsDto {
}
exports.ProfileStatsDto = ProfileStatsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número de sonhos criados',
        example: 5,
    }),
    __metadata("design:type", Number)
], ProfileStatsDto.prototype, "dreams", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número de metas definidas',
        example: 3,
    }),
    __metadata("design:type", Number)
], ProfileStatsDto.prototype, "goals", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número de hábitos ativos',
        example: 7,
    }),
    __metadata("design:type", Number)
], ProfileStatsDto.prototype, "habits", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número de métricas de saúde registradas',
        example: 2,
    }),
    __metadata("design:type", Number)
], ProfileStatsDto.prototype, "healthMetrics", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número de fontes de renda',
        example: 1,
    }),
    __metadata("design:type", Number)
], ProfileStatsDto.prototype, "incomeSources", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número de conteúdos salvos',
        example: 4,
    }),
    __metadata("design:type", Number)
], ProfileStatsDto.prototype, "savedContents", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Número de conexões na comunidade',
        example: 6,
    }),
    __metadata("design:type", Number)
], ProfileStatsDto.prototype, "communityConnections", void 0);
//# sourceMappingURL=profile.dto.js.map