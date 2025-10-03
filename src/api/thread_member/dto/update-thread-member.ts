import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para atualização de thread members
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateThreadMemberSchema = z.object({
  entity: z
    .enum(['USER', 'CONTACT', 'AGENT'], {
      invalid_type_error: 'Entity deve ser: user, contact ou agent',
    })
    .optional(),

  entityId: z.string().optional(),

  status: z
    .string()
    .min(1, 'Status deve ter pelo menos 1 caractere')
    .max(50, 'Status deve ter no máximo 50 caracteres')
    .trim()
    .optional(),

  metadata: z.record(z.any()).optional(),

  createdById: z
    .string()

    .optional(),
});

/**
 * DTO para atualização de thread members com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class UpdateThreadMemberDto extends createZodDto(
  UpdateThreadMemberSchema,
) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateThreadMemberType = z.infer<typeof UpdateThreadMemberSchema>;
