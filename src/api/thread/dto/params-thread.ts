import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de thread
 */
export const ThreadIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * Schema de validação para UUID de thread
 */
export const ThreadUuidSchema = z.object({
  uuid: z.string(),
});

/**
 * DTO para ID de thread com validação Zod
 */
export class ThreadIdDto extends createZodDto(ThreadIdSchema) {}

/**
 * DTO para UUID de thread com validação Zod
 */
export class ThreadUuidDto extends createZodDto(ThreadUuidSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type ThreadIdType = z.infer<typeof ThreadIdSchema>;
export type ThreadUuidType = z.infer<typeof ThreadUuidSchema>;
