import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de thread member
 */
export const ThreadMemberIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * Schema de validação para Thread ID em thread member
 */
export const ThreadMemberThreadIdSchema = z.object({
  threadId: z.string(),
});

/**
 * Schema de validação para Entity e Entity ID
 */
export const ThreadMemberEntitySchema = z.object({
  entity: z.enum(['USER', 'CONTACT', 'AGENT', 'credential'], {
    required_error: 'Entity é obrigatório',
    invalid_type_error: 'Entity deve ser: user, contact, agent ou credential',
  }),
  entityId: z.string(),
});

/**
 * DTO para ID de thread member com validação Zod
 */
export class ThreadMemberIdDto extends createZodDto(ThreadMemberIdSchema) {}

/**
 * DTO para Thread ID de thread member com validação Zod
 */
export class ThreadMemberThreadIdDto extends createZodDto(
  ThreadMemberThreadIdSchema,
) {}

/**
 * DTO para Entity de thread member com validação Zod
 */
export class ThreadMemberEntityDto extends createZodDto(
  ThreadMemberEntitySchema,
) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type ThreadMemberIdType = z.infer<typeof ThreadMemberIdSchema>;
export type ThreadMemberThreadIdType = z.infer<
  typeof ThreadMemberThreadIdSchema
>;
export type ThreadMemberEntityType = z.infer<typeof ThreadMemberEntitySchema>;
