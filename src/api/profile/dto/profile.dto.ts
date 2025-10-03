import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsDateString,
  IsBoolean,
  IsObject,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class CreateProfileDto {
  @ApiProperty({
    description: 'Nome completo do usuário',
    example: 'João Silva',
    minLength: 2,
    maxLength: 100,
  })
  @IsString({ message: 'Nome é obrigatório' })
  @MinLength(2, { message: 'Nome deve ter pelo menos 2 caracteres' })
  @MaxLength(100, { message: 'Nome deve ter no máximo 100 caracteres' })
  name: string;

  @ApiProperty({
    description: 'Email do usuário',
    example: 'joao@example.com',
  })
  @IsEmail({}, { message: 'Email deve ser válido' })
  email: string;

  @ApiPropertyOptional({
    description: 'Papel do usuário no sistema',
    enum: Role,
    example: Role.VIEWER,
  })
  @IsOptional()
  @IsEnum(Role, { message: 'Role deve ser válida' })
  role?: Role;

  @ApiPropertyOptional({
    description: 'URL da foto de perfil',
    example: 'https://example.com/photo.jpg',
  })
  @IsOptional()
  @IsString({ message: 'URL da foto de perfil deve ser uma string' })
  profilePicture?: string;

  @ApiPropertyOptional({
    description: 'Nome de exibição (apelido)',
    example: 'João',
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'Nome de exibição deve ser uma string' })
  @MaxLength(100, {
    message: 'Nome de exibição deve ter no máximo 100 caracteres',
  })
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Gênero do usuário',
    example: 'masculino',
    maxLength: 50,
  })
  @IsOptional()
  @IsString({ message: 'Gênero deve ser uma string' })
  @MaxLength(50, { message: 'Gênero deve ter no máximo 50 caracteres' })
  gender?: string;

  @ApiPropertyOptional({
    description: 'Data de nascimento',
    example: '1990-01-01',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Data de nascimento deve ser uma data válida' })
  birthDate?: string;

  @ApiPropertyOptional({
    description: 'CPF do usuário',
    example: '123.456.789-00',
    pattern: '^\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}$',
  })
  @IsOptional()
  @IsString({ message: 'CPF deve ser uma string' })
  @Matches(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
    message: 'CPF deve estar no formato XXX.XXX.XXX-XX',
  })
  cpf?: string;

  @ApiPropertyOptional({
    description: 'Número do WhatsApp',
    example: '+5511999999999',
    pattern: '^\\+?[1-9]\\d{1,14}$',
  })
  @IsOptional()
  @IsString({ message: 'WhatsApp deve ser uma string' })
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'WhatsApp deve ser um número válido',
  })
  whatsapp?: string;

  @ApiPropertyOptional({
    description: 'Biografia do usuário',
    example: 'Desenvolvedor apaixonado por tecnologia',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: 'Bio deve ser uma string' })
  @MaxLength(500, { message: 'Bio deve ter no máximo 500 caracteres' })
  bio?: string;

  @ApiPropertyOptional({
    description: 'Cargo/profissão',
    example: 'Desenvolvedor Full Stack',
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'Cargo deve ser uma string' })
  @MaxLength(100, { message: 'Cargo deve ter no máximo 100 caracteres' })
  jobTitle?: string;

  @ApiPropertyOptional({
    description: 'Configurações personalizadas do usuário',
    example: { theme: 'dark', notifications: true },
  })
  @IsOptional()
  @IsObject({ message: 'Configurações devem ser um objeto' })
  settings?: Record<string, any>;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({
    description: 'Nome completo do usuário',
    example: 'João Silva',
    minLength: 2,
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'Nome deve ser uma string' })
  @MinLength(2, { message: 'Nome deve ter pelo menos 2 caracteres' })
  @MaxLength(100, { message: 'Nome deve ter no máximo 100 caracteres' })
  name?: string;

  @ApiPropertyOptional({
    description: 'Email do usuário',
    example: 'joao@example.com',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Email deve ser válido' })
  email?: string;

  @ApiPropertyOptional({
    description: 'Papel do usuário no sistema',
    enum: Role,
    example: Role.VIEWER,
  })
  @IsOptional()
  @IsEnum(Role, { message: 'Role deve ser válida' })
  role?: Role;

  @ApiPropertyOptional({
    description: 'URL da foto de perfil',
    example: 'https://example.com/photo.jpg',
  })
  @IsOptional()
  @IsString({ message: 'URL da foto de perfil deve ser uma string' })
  profilePicture?: string;

  @ApiPropertyOptional({
    description: 'Nome de exibição (apelido)',
    example: 'João',
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'Nome de exibição deve ser uma string' })
  @MaxLength(100, {
    message: 'Nome de exibição deve ter no máximo 100 caracteres',
  })
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Gênero do usuário',
    example: 'masculino',
    maxLength: 50,
  })
  @IsOptional()
  @IsString({ message: 'Gênero deve ser uma string' })
  @MaxLength(50, { message: 'Gênero deve ter no máximo 50 caracteres' })
  gender?: string;

  @ApiPropertyOptional({
    description: 'Data de nascimento',
    example: '1990-01-01',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Data de nascimento deve ser uma data válida' })
  birthDate?: string;

  @ApiPropertyOptional({
    description: 'CPF do usuário',
    example: '123.456.789-00',
    pattern: '^\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}$',
  })
  @IsOptional()
  @IsString({ message: 'CPF deve ser uma string' })
  @Matches(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
    message: 'CPF deve estar no formato XXX.XXX.XXX-XX',
  })
  cpf?: string;

  @ApiPropertyOptional({
    description: 'Número do WhatsApp',
    example: '+5511999999999',
    pattern: '^\\+?[1-9]\\d{1,14}$',
  })
  @IsOptional()
  @IsString({ message: 'WhatsApp deve ser uma string' })
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'WhatsApp deve ser um número válido',
  })
  whatsapp?: string;

  @ApiPropertyOptional({
    description: 'Biografia do usuário',
    example: 'Desenvolvedor apaixonado por tecnologia',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: 'Bio deve ser uma string' })
  @MaxLength(500, { message: 'Bio deve ter no máximo 500 caracteres' })
  bio?: string;

  @ApiPropertyOptional({
    description: 'Cargo/profissão',
    example: 'Desenvolvedor Full Stack',
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'Cargo deve ser uma string' })
  @MaxLength(100, { message: 'Cargo deve ter no máximo 100 caracteres' })
  jobTitle?: string;

  @ApiPropertyOptional({
    description: 'Configurações personalizadas do usuário',
    example: { theme: 'dark', notifications: true },
  })
  @IsOptional()
  @IsObject({ message: 'Configurações devem ser um objeto' })
  settings?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Indica se o onboarding foi completado',
    example: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'Onboarding completado deve ser um booleano' })
  completedOnboarding?: boolean;
}

export class ProfileResponseDto {
  @ApiProperty({
    description: 'ID único do perfil',
    example: 'user-123',
  })
  id: string;

  @ApiProperty({
    description: 'Nome completo do usuário',
    example: 'João Silva',
  })
  name: string;

  @ApiProperty({
    description: 'Email do usuário',
    example: 'joao@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'Slug único do perfil',
    example: 'joao-silva',
  })
  username: string;

  @ApiProperty({
    description: 'Papel do usuário no sistema',
    enum: Role,
    example: Role.VIEWER,
  })
  role: Role;

  @ApiPropertyOptional({
    description: 'URL da foto de perfil',
    example: 'https://example.com/photo.jpg',
  })
  profilePicture?: string;

  @ApiPropertyOptional({
    description: 'Nome de exibição (apelido)',
    example: 'João',
  })
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Gênero do usuário',
    example: 'masculino',
  })
  gender?: string;

  @ApiPropertyOptional({
    description: 'Data de nascimento',
    example: '1990-01-01T00:00:00.000Z',
  })
  birthDate?: Date;

  @ApiPropertyOptional({
    description: 'CPF do usuário',
    example: '123.456.789-00',
  })
  cpf?: string;

  @ApiPropertyOptional({
    description: 'Número do WhatsApp',
    example: '+5511999999999',
  })
  whatsapp?: string;

  @ApiPropertyOptional({
    description: 'Biografia do usuário',
    example: 'Desenvolvedor apaixonado por tecnologia',
  })
  bio?: string;

  @ApiProperty({
    description: 'Indica se o email foi confirmado',
    example: false,
  })
  emailConfirmed: boolean;

  @ApiPropertyOptional({
    description: 'Cargo/profissão',
    example: 'Desenvolvedor Full Stack',
  })
  jobTitle?: string;

  @ApiPropertyOptional({
    description: 'ID do workspace selecionado pelo usuário',
    example: 'workspace-123',
  })
  workspaceSelectedId?: string;

  @ApiPropertyOptional({
    description: 'Configurações personalizadas do usuário',
    example: { theme: 'dark', notifications: true },
  })
  settings?: Record<string, any>;

  @ApiProperty({
    description: 'Indica se o onboarding foi completado',
    example: false,
  })
  completedOnboarding: boolean;

  @ApiProperty({
    description: 'Data de criação do perfil',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data da última atualização',
    example: '2024-01-01T00:00:00.000Z',
  })
  updatedAt: Date;
}

export class ProfileStatsDto {
  @ApiProperty({
    description: 'Número de sonhos criados',
    example: 5,
  })
  dreams: number;

  @ApiProperty({
    description: 'Número de metas definidas',
    example: 3,
  })
  goals: number;

  @ApiProperty({
    description: 'Número de hábitos ativos',
    example: 7,
  })
  habits: number;

  @ApiProperty({
    description: 'Número de métricas de saúde registradas',
    example: 2,
  })
  healthMetrics: number;

  @ApiProperty({
    description: 'Número de fontes de renda',
    example: 1,
  })
  incomeSources: number;

  @ApiProperty({
    description: 'Número de conteúdos salvos',
    example: 4,
  })
  savedContents: number;

  @ApiProperty({
    description: 'Número de conexões na comunidade',
    example: 6,
  })
  communityConnections: number;
}
