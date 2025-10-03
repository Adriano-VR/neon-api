import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de tool
 */
export const ToolIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * Schema de validação para Slug de tool
 */
export const ToolSlugSchema = z.object({
  slug: z
    .string()
    .min(1, 'Slug é obrigatório')
    .max(100, 'Slug deve ter no máximo 100 caracteres')
    .regex(
      /^[a-z0-9-]+$/,
      'Slug deve conter apenas letras minúsculas, números e hífens',
    ),
});

/**
 * DTO para ID de tool com validação Zod
 */
export class ToolIdDto extends createZodDto(ToolIdSchema) {}

/**
 * DTO para Slug de tool com validação Zod
 */
export class ToolSlugDto extends createZodDto(ToolSlugSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type ToolIdType = z.infer<typeof ToolIdSchema>;
export type ToolSlugType = z.infer<typeof ToolSlugSchema>;
