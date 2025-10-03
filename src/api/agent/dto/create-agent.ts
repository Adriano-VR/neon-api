import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de agentes
 * Segue os princípios SOLID e Clean Code
 */
export const CreateAgentSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim(),

  instructions: z.string().min(1, 'Instruções são obrigatórias').trim().optional(),

  description: z
    .string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .trim()
    .optional(),

  category: z
    .string()
    .max(50, 'Categoria deve ter no máximo 50 caracteres')
    .trim()
    .optional(),

  modelId: z.string(),

  workspaceId: z.string().optional(),

  is_published: z.boolean().optional(),

  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING']).optional(),
});

/**
 * DTO para criação de agentes com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateAgentDto extends createZodDto(CreateAgentSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateAgentType = z.infer<typeof CreateAgentSchema>;
