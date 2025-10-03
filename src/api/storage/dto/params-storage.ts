import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de Storage
 */
export const StorageIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * DTO para ID de Storage com validação Zod
 */
export class StorageIdDto extends createZodDto(StorageIdSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type StorageIdType = z.infer<typeof StorageIdSchema>;
