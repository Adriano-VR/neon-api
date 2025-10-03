import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de thread members
 * Segue os princípios SOLID e Clean Code
 */
export const CreateThreadMemberSchema = z.object({
  entity: z.enum(['USER', 'CONTACT', 'AGENT'], {
    required_error: 'Entity é obrigatório',
    invalid_type_error: 'Entity deve ser: user, contact, agent ou credential',
  }),

  entityId: z.string(),

  threadId: z.string(),

  status: z
    .string()
    .min(1, 'Status é obrigatório')
    .max(50, 'Status deve ter no máximo 50 caracteres')
    .trim()
    .default('ACTIVE'),

  metadata: z.record(z.any()).optional().default({}),

  createdById: z
    .string()

    .optional(),
});

/**
 * DTO para criação de thread members com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateThreadMemberDto extends createZodDto(
  CreateThreadMemberSchema,
) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateThreadMemberType = z.infer<typeof CreateThreadMemberSchema>;
