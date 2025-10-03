import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de agente
 */
export const AgentIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * Schema de validação para Slug de agente
 */
export const AgentSlugSchema = z.object({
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
 * DTO para ID de agente com validação Zod
 */
export class AgentIdDto extends createZodDto(AgentIdSchema) {}

/**
 * DTO para Slug de agente com validação Zod
 */
export class AgentSlugDto extends createZodDto(AgentSlugSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type AgentIdType = z.infer<typeof AgentIdSchema>;
export type AgentSlugType = z.infer<typeof AgentSlugSchema>;
