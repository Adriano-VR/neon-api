import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de tools
 * Segue os princípios SOLID e Clean Code
 */
export const CreateToolSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim(),

  description: z
    .string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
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

  config: z.record(z.any()).optional().default({}),

  isActive: z.boolean().optional().default(true),

  agentId: z.string().min(1, 'ID do agente é obrigatório'),

  toolSource: z.enum(['agno', 'custom', 'mcp']).optional().default('custom'),

  sourceId: z.string().optional(),
});

/**
 * DTO para criação de tools com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateToolDto extends createZodDto(CreateToolSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateToolType = z.infer<typeof CreateToolSchema>;
