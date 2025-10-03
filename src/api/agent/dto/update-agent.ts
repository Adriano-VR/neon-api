import { z } from 'zod';

/**
 * Schema de validação para atualização de agentes
 * Segue os princípios SOLID e Clean Code
 */

// Schema simplificado para debug e campos comuns
export const SimpleUpdateAgentSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Nome deve ter pelo menos 1 caractere')
      .max(100, 'Nome deve ter no máximo 100 caracteres')
      .trim()
      .optional(),

    instructions: z
      .string()
      .min(1, 'Instruções devem ter pelo menos 1 caractere')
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

    // Campos específicos do AgentUpdateInput
    is_template: z.boolean().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING']).optional(),
    category: z.string().optional(),
    featured: z.boolean().optional(),
    is_published: z.boolean().optional(),

    // Campos JSON como any por enquanto para debug
    memory: z.any().optional(),
    context: z.any().optional(),
    agentData: z.any().optional(),
    userData: z.any().optional(),
    knowledge: z.any().optional(),
    extraData: z.any().optional(),

    // Campos de configuração
    addContext: z.boolean().optional(),
    resolveContext: z.boolean().optional(),
    addHistoryToMessages: z.boolean().optional(),
    searchKnowledge: z.boolean().optional(),
    updateKnowledge: z.boolean().optional(),
    debugMode: z.boolean().optional(),

    mcpServersJson: z.any().optional(),
  })
  .passthrough(); // Permite campos extras sem falhar

// Use o schema complexo do Prisma apenas se necessário
export const UpdateAgentSchema = SimpleUpdateAgentSchema;

/**
 * DTO para atualização de agentes com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateAgentType = z.infer<typeof UpdateAgentSchema>;
