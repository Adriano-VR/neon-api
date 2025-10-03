import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { z } from 'zod';

export const CreateWorkspaceSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim(),
  description: z
    .string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .trim()
    .optional(),
  is_default: z.boolean().optional().default(false),
  settings: z.record(z.any()).optional().default({}),
  owner_id: z.string(),
});

export class CreateWorkspaceDto {
  @ApiProperty({
    description: 'Nome do workspace',
    example: 'Meu Workspace',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @MinLength(1, { message: 'Nome é obrigatório' })
  @MaxLength(100, { message: 'Nome deve ter no máximo 100 caracteres' })
  name: string;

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
    description: 'ID do proprietário do workspace',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  owner_id: string;
}

export type CreateWorkspaceType = z.infer<typeof CreateWorkspaceSchema>;
