import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de evento
 */
export const EventIdSchema = z.object({
    id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * DTO para ID de evento com validação Zod
 */
export class EventIdDto extends createZodDto(EventIdSchema) { }

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type EventIdType = z.infer<typeof EventIdSchema>;