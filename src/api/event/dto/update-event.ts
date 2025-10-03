import { z } from 'zod';

/**
 * Schema de validação para atualização de eventos
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateEventSchema = z
    .object({
        origin: z
            .string()
            .min(1, 'Origem deve ter pelo menos 1 caractere')
            .max(100, 'Origem deve ter no máximo 100 caracteres')
            .trim()
            .optional(),

        type: z
            .string()
            .min(1, 'Tipo deve ter pelo menos 1 caractere')
            .max(100, 'Tipo deve ter no máximo 100 caracteres')
            .trim()
            .optional(),

        data: z.any().optional(),

        workspaceId: z
            .string()
            .uuid('WorkspaceId deve ser um UUID válido')
            .optional(),
    })
    .passthrough(); // Permite campos extras sem falhar

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateEventType = z.infer<typeof UpdateEventSchema>;