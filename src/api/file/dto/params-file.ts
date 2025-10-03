import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de File
 */
export const FileIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * DTO para ID de File com validação Zod
 */
export class FileIdDto extends createZodDto(FileIdSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type FileIdType = z.infer<typeof FileIdSchema>;
