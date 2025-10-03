import { z } from 'zod';

/**
 * Schema de validação para atualização de tools
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateToolSchema = z
  .object({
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

    slug: z
      .string()
      .min(1, 'Slug deve ter pelo menos 1 caractere')
      .max(100, 'Slug deve ter no máximo 100 caracteres')
      .regex(
        /^[a-z0-9-]+$/,
        'Slug deve conter apenas letras minúsculas, números e hífens',
      )
      .trim()
      .optional(),

    type: z
      .enum([
        'SEARCH',
        'SOCIAL',
        'WEBSCRAPER',
        'DATA',
        'LOCAL',
        'MODELS',
        'OTHER',
      ])
      .optional(),

    config: z.record(z.any()).optional(),

    isActive: z.boolean().optional(),

    toolSource: z.enum(['agno', 'custom', 'mcp']).optional(),

    sourceId: z.string().optional(),
  })
  .passthrough(); // Permite campos extras sem falhar

/**
 * DTO para atualização de tools com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateToolType = z.infer<typeof UpdateToolSchema>;
