import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';

export enum LinkType {
  WHATSAPP = 'whatsapp',
  INSTAGRAM = 'instagram',
  TELEGRAM = 'telegram',
  X = 'x',
  EMAIL = 'email',
}

export class CreateLinkDto {
  @ApiProperty({
    description: 'Tipo do link',
    enum: LinkType,
    example: LinkType.INSTAGRAM,
  })
  @IsEnum(LinkType)
  type: LinkType;

  @ApiProperty({
    description: 'Valor do link (username, email, telefone, etc.)',
    example: '@usuario ou usuario@email.com',
  })
  @IsString()
  value: string;

  @ApiProperty({
    description: 'Se o link está ativo',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateLinkDto {
  @ApiProperty({
    description: 'Tipo do link',
    enum: LinkType,
  })
  @IsOptional()
  @IsEnum(LinkType)
  type?: LinkType;

  @ApiProperty({
    description: 'Valor do link (username, email, telefone, etc.)',
  })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiProperty({
    description: 'Se o link está ativo',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class LinkResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: LinkType })
  type: LinkType;

  @ApiProperty()
  value: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  profileId: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
