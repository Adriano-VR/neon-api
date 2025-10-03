import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class LinkDto {
  @ApiProperty({
    description: 'Tipo do link',
    enum: ['whatsapp', 'instagram', 'telegram', 'x', 'email'],
  })
  type: 'whatsapp' | 'instagram' | 'telegram' | 'x' | 'email';

  @ApiProperty({
    description: 'Valor do link (username, email, telefone, etc.)',
    example: '@usuario ou usuario@email.com',
  })
  value: string;
}

export class TribeDto {
  @ApiProperty({ description: 'Nome da tribo' })
  name: string;

  @ApiProperty({ description: 'Descrição da tribo (opcional)' })
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Cor da tribo (opcional)' })
  @IsOptional()
  color?: string;
}

export class ProjectDto {
  @ApiProperty({ description: 'Título do projeto' })
  title: string;

  @ApiProperty({ description: 'Descrição do projeto (opcional)' })
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'URL do projeto (opcional)' })
  @IsOptional()
  url?: string;

  @ApiProperty({ description: 'Cor do projeto (opcional)' })
  @IsOptional()
  color?: string;
}

export class InterestDto {
  @ApiProperty({ description: 'Nome do interesse' })
  name: string;

  @ApiProperty({ description: 'Categoria do interesse (opcional)' })
  @IsOptional()
  category?: string;

  @ApiProperty({ description: 'Cor do interesse (opcional)' })
  @IsOptional()
  color?: string;
}

export class UpdatePublicProfileDto {
  @ApiProperty({ description: 'Links do perfil', type: [LinkDto] })
  @IsOptional()
  links?: LinkDto[];

  @ApiProperty({ description: 'Tribos do perfil', type: [TribeDto] })
  @IsOptional()
  tribes?: TribeDto[];

  @ApiProperty({ description: 'Projetos do perfil', type: [ProjectDto] })
  @IsOptional()
  projects?: ProjectDto[];

  @ApiProperty({ description: 'Interesses do perfil', type: [InterestDto] })
  @IsOptional()
  interests?: InterestDto[];
}

export class PublicProfileResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  displayName?: string;

  @ApiProperty()
  username: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  profilePicture?: string;

  @ApiProperty()
  bio?: string;

  @ApiProperty()
  jobTitle?: string;

  @ApiProperty({ type: [LinkDto] })
  links: LinkDto[];

  @ApiProperty({ type: [TribeDto] })
  tribes: TribeDto[];

  @ApiProperty({ type: [ProjectDto] })
  projects: ProjectDto[];

  @ApiProperty({ type: [InterestDto] })
  interests: InterestDto[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
