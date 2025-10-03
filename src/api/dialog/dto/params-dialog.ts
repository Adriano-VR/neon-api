import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de dialog
 */
export const DialogIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * Schema de validação para UUID de dialog
 */
export const DialogUuidSchema = z.object({
  uuid: z.string(),
});

/**
 * DTO para ID de dialog com validação Zod
 */
export class DialogIdDto extends createZodDto(DialogIdSchema) {}

/**
 * DTO para UUID de dialog com validação Zod
 */
export class DialogUuidDto extends createZodDto(DialogUuidSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type DialogIdType = z.infer<typeof DialogIdSchema>;
export type DialogUuidType = z.infer<typeof DialogUuidSchema>;
