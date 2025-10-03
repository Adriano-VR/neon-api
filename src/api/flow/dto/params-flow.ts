import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de flow
 */
export const FlowIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * DTO para ID de flow com validação Zod
 */
export class FlowIdDto extends createZodDto(FlowIdSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type FlowIdType = z.infer<typeof FlowIdSchema>;
