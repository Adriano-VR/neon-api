import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de VectorFile
 */
export const VectorFileIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * DTO para ID de VectorFile com validação Zod
 */
export class VectorFileIdDto extends createZodDto(VectorFileIdSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type VectorFileIdType = z.infer<typeof VectorFileIdSchema>;
