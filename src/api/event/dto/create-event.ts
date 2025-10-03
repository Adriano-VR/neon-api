import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de eventos
 * Segue os princípios SOLID e Clean Code
 */
export const CreateEventSchema = z.object({
    origin: z
        .string()
        .min(1, 'Origem é obrigatória')
        .max(100, 'Origem deve ter no máximo 100 caracteres')
        .trim()
        .optional(),

    type: z
        .string()
        .min(1, 'Tipo é obrigatório')
        .max(100, 'Tipo deve ter no máximo 100 caracteres')
        .trim(),

    data: z.any().optional(),

    workspaceId: z
        .string()


        .optional(),
});

/**
 * DTO para criação de eventos com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateEventDto extends createZodDto(CreateEventSchema) { }

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateEventType = z.infer<typeof CreateEventSchema>;