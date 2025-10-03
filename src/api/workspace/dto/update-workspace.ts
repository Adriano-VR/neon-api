import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import {
  IsString,
  IsOptional,
  IsBoolean,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export const UpdateWorkspaceSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome deve ter pelo menos 1 caractere')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim()
    .optional(),
  description: z
    .string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .trim()
    .optional(),
  is_default: z.boolean().optional(),
  settings: z.record(z.any()).optional(),
  slug: z
    .string()
    .min(1, 'Slug deve ter pelo menos 1 caractere')
    .max(100, 'Slug deve ter no máximo 100 caracteres')
    .trim()
    .optional(),
});

export class UpdateWorkspaceDto {
  @ApiProperty({
    description: 'Nome do workspace',
    example: 'Meu Workspace',
    required: false,
    minLength: 1,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Nome deve ter pelo menos 1 caractere' })
  @MaxLength(100, { message: 'Nome deve ter no máximo 100 caracteres' })
  name?: string;

  @ApiProperty({
    description: 'Descrição do workspace',
    example: 'Workspace para projetos pessoais',
    required: false,
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Descrição deve ter no máximo 500 caracteres' })
  description?: string;

  @ApiProperty({
    description: 'Se é o workspace padrão',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_default?: boolean;

  @ApiProperty({
    description: 'Configurações do workspace',
    example: {},
    required: false,
  })
  @IsOptional()
  settings?: Record<string, any>;

  @ApiProperty({
    description: 'Slug do workspace',
    example: 'meu-workspace',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Slug deve ter pelo menos 1 caractere' })
  @MaxLength(100, { message: 'Slug deve ter no máximo 100 caracteres' })
  slug?: string;
}

export type UpdateWorkspaceType = z.infer<typeof UpdateWorkspaceSchema>;
